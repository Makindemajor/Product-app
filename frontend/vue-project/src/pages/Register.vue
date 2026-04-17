<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";

const username = ref("");
const password = ref("");
const error = ref("");
const success = ref("");
const loading = ref(false);
const router = useRouter();

const register = async () => {
  error.value = "";
  success.value = "";
  loading.value = true;
  try {
    const res = await fetch("http://localhost:3000/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.value, password: password.value }),
    });

    const data = await res.json();

    if (!res.ok) {
      error.value = data.message;
      return;
    }

    success.value = "Registered! Redirecting to login...";
    setTimeout(() => router.push("/login"), 1500);
  } catch {
    error.value = "Server error. Try again.";
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="page">
    <div class="card">
      <h2>Create Account</h2>
      <p class="subtitle">Register to get started</p>

      <div class="field">
        <label>Username</label>
        <input v-model="username" placeholder="Choose a username" />
      </div>

      <div class="field">
        <label>Password</label>
        <input v-model="password" type="password" placeholder="Choose a password" />
      </div>

      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="success" class="success">{{ success }}</p>

      <button @click="register" :disabled="loading">
        {{ loading ? "Registering..." : "Register" }}
      </button>

      <p class="switch">Already have an account? <router-link to="/login">Login</router-link></p>
    </div>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
}
.card {
  background: white;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
h2 { margin: 0; font-size: 1.6rem; color: #1a1a2e; font-weight: 700; }
.subtitle { margin: 0; color: #888; font-size: 0.9rem; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field label { font-size: 0.85rem; font-weight: 600; color: #444; }
.field input {
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.95rem;
  outline: none;
  transition: border 0.2s;
}
.field input:focus { border-color: #7c3aed; }
button {
  padding: 12px;
  background: #7c3aed;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}
button:hover:not(:disabled) { background: #6d28d9; }
button:disabled { opacity: 0.6; cursor: not-allowed; }
.error { color: #e53e3e; font-size: 0.85rem; margin: 0; }
.success { color: #38a169; font-size: 0.85rem; margin: 0; }
.switch { text-align: center; font-size: 0.85rem; color: #666; margin: 0; }
.switch a { color: #7c3aed; font-weight: 600; text-decoration: none; }
</style>
