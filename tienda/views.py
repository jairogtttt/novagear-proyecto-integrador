from decimal import Decimal
import uuid
from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Categoria, Producto, Pedido, DetallePedido
from .serializers import CategoriaSerializer, ProductoSerializer, PedidoSerializer

class CategoriaListView(generics.ListAPIView):
    queryset = Categoria.objects.filter(activa=True)
    serializer_class = CategoriaSerializer

class ProductoListView(generics.ListAPIView):
    serializer_class = ProductoSerializer

    def get_queryset(self):
        qs = Producto.objects.select_related("categoria").prefetch_related("resenas").all()
        cat = self.request.query_params.get("categoria")
        q = self.request.query_params.get("search")
        if cat:
            qs = qs.filter(categoria__slug=cat)
        if q:
            qs = qs.filter(nombre__icontains=q)
        return qs

class PedidoListCreateView(APIView):
    def get(self, request):
        pedidos = Pedido.objects.select_related("cliente").prefetch_related("detalles__producto").all()
        return Response(PedidoSerializer(pedidos, many=True).data)

    def post(self, request):
        items = request.data.get("items", [])
        direccion = request.data.get("direccion_envio", "Av. Universitaria 1801, Lima")
        metodo = request.data.get("metodo_pago", "yape_plin")
        if not items:
            return Response({"detail": "El carrito está vacío."}, status=status.HTTP_400_BAD_REQUEST)

        cliente = request.user if request.user.is_authenticated else User.objects.filter(is_superuser=False).first() or User.objects.first()

        with transaction.atomic():
            total = Decimal("0.00")
            lineas = []
            for it in items:
                prod = Producto.objects.select_for_update().get(pk=it["producto_id"])
                qty = int(it["cantidad"])
                if prod.stock < qty:
                    return Response({"detail": f"Stock insuficiente para {prod.nombre}"}, status=status.HTTP_400_BAD_REQUEST)
                total += prod.precio * qty
                lineas.append((prod, qty, prod.precio))

            pedido = Pedido.objects.create(
                cliente=cliente,
                codigo=f"NG-{uuid.uuid4().hex[:6].upper()}",
                direccion_envio=direccion,
                metodo_pago=metodo,
                estado="pagado",
                total=total,
            )
            for prod, qty, precio in lineas:
                DetallePedido.objects.create(pedido=pedido, producto=prod, cantidad=qty, precio_unitario=precio)
                prod.stock -= qty
                prod.save(update_fields=["stock"])

        return Response(PedidoSerializer(pedido).data, status=status.HTTP_201_CREATED)
