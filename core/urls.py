from django.contrib import admin
from django.urls import path
from tienda.views import CategoriaListView, ProductoListView, PedidoListCreateView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/categorias/", CategoriaListView.as_view()),
    path("api/productos/", ProductoListView.as_view()),
    path("api/pedidos/", PedidoListCreateView.as_view()),
]
