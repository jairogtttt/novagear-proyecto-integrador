from rest_framework import serializers
from .models import Categoria, Producto, Pedido, DetallePedido, ResenaProducto

class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = "__all__"

class ResenaSerializer(serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(source="cliente.username", read_only=True)

    class Meta:
        model = ResenaProducto
        fields = ["id", "cliente_nombre", "calificacion", "comentario", "creada_en"]

class ProductoSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source="categoria.nombre", read_only=True)
    resenas = ResenaSerializer(many=True, read_only=True)

    class Meta:
        model = Producto
        fields = [
            "id", "categoria", "categoria_nombre", "sku", "nombre",
            "marca", "descripcion", "imagen_url", "precio", "stock",
            "destacado", "creado_en", "resenas"
        ]

class DetallePedidoSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source="producto.nombre", read_only=True)

    class Meta:
        model = DetallePedido
        fields = ["id", "producto", "producto_nombre", "cantidad", "precio_unitario"]

class PedidoSerializer(serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(source="cliente.username", read_only=True)
    detalles = DetallePedidoSerializer(many=True, read_only=True)

    class Meta:
        model = Pedido
        fields = [
            "id", "codigo", "cliente", "cliente_nombre", "direccion_envio",
            "metodo_pago", "estado", "total", "fecha_pedido", "detalles"
        ]
