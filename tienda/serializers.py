from rest_framework import serializers
from .models import Categoria, Producto, Pedido, DetallePedido, ResenaProducto

class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ["id", "nombre", "slug", "descripcion", "activa"]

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
        fields = ["id", "sku", "nombre", "marca", "descripcion", "precio", "stock", "destacado", "categoria", "categoria_nombre", "resenas"]

class DetallePedidoSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source="producto.nombre", read_only=True)

    class Meta:
        model = DetallePedido
        fields = ["id", "producto", "producto_nombre", "cantidad", "precio_unitario", "subtotal"]

class PedidoSerializer(serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(source="cliente.username", read_only=True)
    detalles = DetallePedidoSerializer(many=True, read_only=True)

    class Meta:
        model = Pedido
        fields = ["id", "codigo", "cliente_nombre", "direccion_envio", "metodo_pago", "estado", "total", "fecha_pedido", "detalles"]
