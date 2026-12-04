from django.contrib import admin
from django.utils.html import format_html
from .models import Categoria, Producto, Pedido, DetallePedido, ResenaProducto

admin.site.site_header = "NovaGear Store — Administración Central"
admin.site.site_title = "Panel Admin NovaGear"
admin.site.index_title = "Gestión del Catálogo, Pedidos y Reseñas"

class DetallePedidoInline(admin.TabularInline):
    model = DetallePedido
    extra = 1
    readonly_fields = ("mostrar_subtotal",)
    fields = ("producto", "cantidad", "precio_unitario", "mostrar_subtotal")

    @admin.display(description="Subtotal (S/)")
    def mostrar_subtotal(self, obj):
        if obj.pk:
            return f"S/ {obj.subtotal:.2f}"
        return "-"

class ResenaInline(admin.TabularInline):
    model = ResenaProducto
    extra = 0
    readonly_fields = ("cliente", "calificacion", "comentario", "creada_en")
    fields = ("cliente", "calificacion", "comentario", "aprobada", "creada_en")

@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ("id", "nombre", "slug", "activa", "total_productos")
    list_filter = ("activa",)
    search_fields = ("nombre", "descripcion")
    prepopulated_fields = {"slug": ("nombre",)}

    @admin.display(description="Productos registrados")
    def total_productos(self, obj):
        return obj.productos.count()

@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ("miniatura", "sku", "nombre", "categoria", "marca", "precio", "estado_stock", "destacado")
    list_display_links = ("miniatura", "sku", "nombre")
    list_filter = ("categoria", "marca", "destacado")
    search_fields = ("sku", "nombre", "marca", "descripcion")
    list_editable = ("precio", "destacado")
    readonly_fields = ("creado_en", "vista_previa_imagen")
    inlines = [ResenaInline]

    @admin.display(description="Imagen")
    def miniatura(self, obj):
        if obj.imagen_url:
            return format_html(
                '<img src="{}" style="width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #334155;" />',
                obj.imagen_url,
            )
        return format_html('<span style="color:#94a3b8;">{}</span>', "Sin foto")

    @admin.display(description="Vista previa")
    def vista_previa_imagen(self, obj):
        if obj.imagen_url:
            return format_html(
                '<img src="{}" style="max-height:180px;border-radius:10px;border:1px solid #334155;" />',
                obj.imagen_url,
            )
        return "Sin imagen asignada"

    @admin.display(description="Stock")
    def estado_stock(self, obj):
        if obj.stock == 0:
            return format_html('<span style="color:#dc2626;font-weight:bold;">{}</span>', "Agotado (0)")
        if obj.stock <= 5:
            return format_html('<span style="color:#d97706;font-weight:bold;">Bajo ({} uds.)</span>', obj.stock)
        return format_html('<span style="color:#16a34a;font-weight:bold;">Disponible ({} uds.)</span>', obj.stock)

@admin.register(Pedido)
class PedidoAdmin(admin.ModelAdmin):
    list_display = ("codigo", "cliente", "metodo_pago", "estado_badge", "total", "fecha_pedido")
    list_filter = ("estado", "metodo_pago", "fecha_pedido")
    search_fields = ("codigo", "cliente__username", "cliente__email", "direccion_envio")
    readonly_fields = ("fecha_pedido", "total")
    inlines = [DetallePedidoInline]

    @admin.display(description="Estado")
    def estado_badge(self, obj):
        colores = {
            "pendiente": "#d97706",
            "pagado": "#2563eb",
            "en_camino": "#7c3aed",
            "entregado": "#16a34a",
            "cancelado": "#dc2626",
        }
        color = colores.get(obj.estado, "#374151")
        return format_html(
            '<span style="background:{};color:white;padding:3px 8px;border-radius:4px;font-size:11px;">{}</span>',
            color,
            obj.get_estado_display(),
        )

@admin.register(ResenaProducto)
class ResenaProductoAdmin(admin.ModelAdmin):
    list_display = ("producto", "cliente", "calificacion", "aprobada", "creada_en")
    list_filter = ("aprobada", "calificacion", "creada_en")
    search_fields = ("producto__nombre", "cliente__username", "comentario")
    list_editable = ("aprobada",)
    readonly_fields = ("creada_en",)
