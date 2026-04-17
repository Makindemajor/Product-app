<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import type { Product } from "../types";

const products = ref<Product[]>([]);
const newProductName = ref("");
const newProductPrice = ref<number | null>(null);
const newProductInStock = ref(true);
const newProductImage = ref<File | null>(null);

const editingId = ref<number | null>(null);
const editName = ref("");
const editPrice = ref<number | null>(null);
const editInStock = ref(true);
const editImage = ref<File | null>(null);

// Modal state
const showLogoutModal = ref(false);
const deleteTargetId = ref<number | null>(null);

const router = useRouter();

// ── Image file handlers ──
const onNewImage = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  newProductImage.value = file ?? null;
};

const onEditImage = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  editImage.value = file ?? null;
};

// ── Fetch ──
const fetchProducts = async () => {
  const res = await fetch("http://localhost:3000/products");
  products.value = await res.json();
};

// ── Add ──
// We use FormData instead of JSON because we're sending a file + text together
const addProduct = async () => {
  if (!newProductName.value || newProductPrice.value === null) return;
  const form = new FormData();
  form.append("name", newProductName.value);
  form.append("price", String(newProductPrice.value));
  form.append("inStock", String(newProductInStock.value));
  if (newProductImage.value) form.append("image", newProductImage.value);

  const res = await fetch("http://localhost:3000/products", { method: "POST", body: form });
  const product: Product = await res.json();
  products.value.push(product);
  newProductName.value = "";
  newProductPrice.value = null;
  newProductInStock.value = true;
  newProductImage.value = null;
};

// ── Edit ──
const startEdit = (product: Product) => {
  editingId.value = product.id;
  editName.value = product.name;
  editPrice.value = product.price;
  editInStock.value = product.inStock;
  editImage.value = null;
};

const cancelEdit = () => {
  editingId.value = null;
  editImage.value = null;
};

const updateProduct = async () => {
  if (editingId.value === null || editPrice.value === null) return;
  const form = new FormData();
  form.append("name", editName.value);
  form.append("price", String(editPrice.value));
  form.append("inStock", String(editInStock.value));
  if (editImage.value) form.append("image", editImage.value);

  const res = await fetch(`http://localhost:3000/products/${editingId.value}`, { method: "PUT", body: form });
  const updated: Product = await res.json();
  const index = products.value.findIndex((p) => p.id === editingId.value);
  if (index !== -1) products.value[index] = updated;
  cancelEdit();
};

// ── Delete with confirmation ──
const confirmDelete = (id: number) => { deleteTargetId.value = id; };
const cancelDelete = () => { deleteTargetId.value = null; };
const deleteProduct = async () => {
  if (deleteTargetId.value === null) return;
  await fetch(`http://localhost:3000/products/${deleteTargetId.value}`, { method: "DELETE" });
  products.value = products.value.filter((p) => p.id !== deleteTargetId.value);
  deleteTargetId.value = null;
};

// ── Logout with confirmation ──
const confirmLogout = () => { showLogoutModal.value = true; };
const cancelLogout = () => { showLogoutModal.value = false; };
const logout = () => {
  localStorage.removeItem("token");
  router.push("/login");
};

onMounted(fetchProducts);
</script>

<template>
  <div class="page">
    <div class="container">

      <!-- HEADER -->
      <div class="header">
        <h1>🛍️ Product Manager</h1>
        <button class="logout-btn" @click="confirmLogout">Logout</button>
      </div>

      <!-- ADD PRODUCT -->
      <div class="card">
        <h3>Add New Product</h3>
        <div class="form-grid">
          <input v-model="newProductName" placeholder="Product name" />
          <input v-model.number="newProductPrice" type="number" placeholder="Price (₦)" />
          <label class="checkbox-label">
            <input type="checkbox" v-model="newProductInStock" /> In Stock
          </label>
          <div class="file-field">
            <label>Image (optional)</label>
            <input type="file" accept="image/*" @change="onNewImage" />
          </div>
          <button class="add-btn" @click="addProduct">Add Product</button>
        </div>
      </div>

      <!-- EDIT PRODUCT -->
      <div v-if="editingId !== null" class="card edit-card">
        <h3>Edit Product</h3>
        <div class="form-grid">
          <input v-model="editName" placeholder="Product name" />
          <input v-model.number="editPrice" type="number" placeholder="Price (₦)" />
          <label class="checkbox-label">
            <input type="checkbox" v-model="editInStock" /> In Stock
          </label>
          <div class="file-field">
            <label>New Image (optional)</label>
            <input type="file" accept="image/*" @change="onEditImage" />
          </div>
          <div class="edit-actions">
            <button class="add-btn" @click="updateProduct">Update</button>
            <button class="cancel-btn" @click="cancelEdit">Cancel</button>
          </div>
        </div>
      </div>

      <!-- PRODUCT LIST -->
      <div class="card">
        <h3>Products ({{ products.length }})</h3>
        <p v-if="products.length === 0" class="empty">No products yet. Add one above!</p>
        <ul class="product-list">
          <li v-for="product in products" :key="product.id" class="product-item">
            <img
              v-if="product.image"
              :src="`http://localhost:3000${product.image}`"
              class="product-img"
              alt="product"
            />
            <div v-else class="product-img-placeholder">📦</div>
            <div class="product-info">
              <span class="product-name">{{ product.name }}</span>
              <span class="product-price">₦{{ product.price }}</span>
              <span :class="product.inStock ? 'badge in' : 'badge out'">
                {{ product.inStock ? "In Stock" : "Out of Stock" }}
              </span>
            </div>
            <div class="product-actions">
              <button class="edit-btn" @click="startEdit(product)">Edit</button>
              <button class="delete-btn" @click="confirmDelete(product.id)">Delete</button>
            </div>
          </li>
        </ul>
      </div>

    </div>

    <!-- LOGOUT MODAL -->
    <div v-if="showLogoutModal" class="modal-overlay">
      <div class="modal">
        <h3>Logout</h3>
        <p>Are you sure you want to logout?</p>
        <div class="modal-actions">
          <button class="cancel-btn" @click="cancelLogout">Cancel</button>
          <button class="confirm-btn" @click="logout">Yes, Logout</button>
        </div>
      </div>
    </div>

    <!-- DELETE MODAL -->
    <div v-if="deleteTargetId !== null" class="modal-overlay">
      <div class="modal">
        <h3>Delete Product</h3>
        <p>Are you sure you want to delete this product? This cannot be undone.</p>
        <div class="modal-actions">
          <button class="cancel-btn" @click="cancelDelete">Cancel</button>
          <button class="danger-btn" @click="deleteProduct">Yes, Delete</button>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.page { min-height: 100vh; background: #f0f2f5; padding: 2rem 1rem; }
.container { max-width: 750px; margin: auto; display: flex; flex-direction: column; gap: 20px; }
.header { display: flex; justify-content: space-between; align-items: center; }
h1 { font-size: 1.6rem; color: #1a1a2e; margin: 0; }
.card { background: white; border-radius: 12px; padding: 1.5rem; box-shadow: 0 2px 12px rgba(0,0,0,0.07); }
.card h3 { margin: 0 0 1rem; color: #333; font-size: 1rem; }
.form-grid { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
.form-grid input:not([type="checkbox"]):not([type="file"]) {
  padding: 9px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.9rem;
  flex: 1;
  min-width: 130px;
  outline: none;
}
.form-grid input:focus { border-color: #7c3aed; }
.checkbox-label { display: flex; align-items: center; gap: 6px; font-size: 0.9rem; color: #555; cursor: pointer; }
.file-field { display: flex; flex-direction: column; gap: 4px; font-size: 0.8rem; color: #666; }
.file-field input { font-size: 0.82rem; }
.add-btn { padding: 9px 18px; background: #7c3aed; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.add-btn:hover { background: #6d28d9; }
.cancel-btn { padding: 9px 18px; background: #e2e8f0; color: #333; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.edit-card { border-left: 4px solid #7c3aed; }
.edit-actions { display: flex; gap: 8px; }
.product-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px; }
.product-item { display: flex; align-items: center; gap: 12px; padding: 12px; background: #f8f9fa; border-radius: 8px; }
.product-img { width: 56px; height: 56px; object-fit: cover; border-radius: 8px; border: 1px solid #eee; }
.product-img-placeholder { width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; background: #eee; border-radius: 8px; font-size: 1.5rem; }
.product-info { display: flex; align-items: center; gap: 12px; flex: 1; flex-wrap: wrap; }
.product-name { font-weight: 600; color: #1a1a2e; }
.product-price { color: #7c3aed; font-weight: 700; }
.badge { padding: 3px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
.badge.in { background: #c6f6d5; color: #276749; }
.badge.out { background: #fed7d7; color: #9b2c2c; }
.product-actions { display: flex; gap: 8px; }
.edit-btn { padding: 6px 14px; background: #e2e8f0; border: none; border-radius: 6px; cursor: pointer; font-size: 0.85rem; font-weight: 600; }
.edit-btn:hover { background: #cbd5e0; }
.delete-btn { padding: 6px 14px; background: #fed7d7; color: #9b2c2c; border: none; border-radius: 6px; cursor: pointer; font-size: 0.85rem; font-weight: 600; }
.delete-btn:hover { background: #feb2b2; }
.logout-btn { padding: 8px 16px; background: white; border: 1px solid #ddd; border-radius: 8px; cursor: pointer; font-weight: 600; color: #555; }
.logout-btn:hover { background: #f8f9fa; }
.empty { color: #aaa; font-size: 0.9rem; text-align: center; padding: 1rem 0; }

/* MODAL */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}
.modal {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  width: 100%;
  max-width: 380px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.15);
}
.modal h3 { margin: 0; font-size: 1.1rem; color: #1a1a2e; }
.modal p { margin: 0; color: #555; font-size: 0.9rem; }
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; }
.confirm-btn { padding: 9px 18px; background: #7c3aed; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.confirm-btn:hover { background: #6d28d9; }
.danger-btn { padding: 9px 18px; background: #e53e3e; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
.danger-btn:hover { background: #c53030; }
</style>
