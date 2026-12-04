from django.db import models
from django.contrib.auth.models import User

class Categoria(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)
    descripcion = models.TextField(blank=True)
    activa = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Categoría"
        verbose_name_plural = "Categorías"
        ordering = ["nombre"]

    def __str__(self):
        return self.nombre

class Producto(models.Model):
    categoria = models.ForeignKey(Categoria, on_delete=models.CASCADE, related_name="productos")
    sku = models.CharField("Código SKU", max_length=30, unique=True)
    nombre = models.CharField(max_length=150)
    marca = models.CharField(max_length=80)
    descripcion = models.TextField()
    imagen_url = models.URLField("URL de Imagen", max_length=500, blank=True, default="")
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.PositiveIntegerField(default=0)
    destacado = models.BooleanField(default=False)
    creado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-creado_en"]

    def __str__(self):
        return f"[{self.sku}] {self.nombre}"

class Pedido(models.Model):
    ESTADOS = [
        ("pendiente", "Pendiente de pago"),
        ("pagado", "Pagado"),
        ("en_camino", "En camino"),
        ("entregado", "Entregado"),
        ("cancelado", "Cancelado"),
    ]
    METODOS_PAGO = [
        ("tarjeta", "Tarjeta de Crédito / Débito"),
        ("yape_plin", "Yape / Plin"),
        ("transferencia", "Transferencia Bancaria"),
    ]

    codigo = models.CharField(max_length=20, unique=True)
    cliente = models.ForeignKey(User, on_delete=models.CASCADE, related_name="pedidos")
    direccion_envio = models.CharField("Dirección de envío", max_length=255)
    metodo_pago = models.CharField("Método de pago", max_length=20, choices=METODOS_PAGO, default="tarjeta")
    estado = models.CharField(max_length=20, choices=ESTADOS, default="pendiente")
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    fecha_pedido = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-fecha_pedido"]

    def __str__(self):
        return f"Orden {self.codigo} - {self.cliente.username}"

    def recalcular_total(self):
        total = sum(item.subtotal for item in self.detalles.all())
        self.total = total
        self.save(update_fields=["total"])

class DetallePedido(models.Model):
    pedido = models.ForeignKey(Pedido, on_delete=models.CASCADE, related_name="detalles")
    producto = models.ForeignKey(Producto, on_delete=models.PROTECT)
    cantidad = models.PositiveIntegerField(default=1)
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        verbose_name = "Línea de pedido"
        verbose_name_plural = "Líneas de pedido"

    @property
    def subtotal(self):
        return self.cantidad * self.precio_unitario

    def __str__(self):
        return f"{self.cantidad}x {self.producto.nombre}"

class ResenaProducto(models.Model):
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE, related_name="resenas")
    cliente = models.ForeignKey(User, on_delete=models.CASCADE)
    calificacion = models.PositiveSmallIntegerField(default=5)
    comentario = models.TextField()
    aprobada = models.BooleanField(default=True)
    creada_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Reseña de Producto"
        verbose_name_plural = "Reseñas de Productos"
        ordering = ["-creada_en"]

    def __str__(self):
        return f"{self.producto.nombre} ({self.calificacion}/5)"
