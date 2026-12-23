<script setup>
import StateBlock from '@/components/StateBlock.vue'
import { useCatalog } from './useCatalog'

const { entries, isLoading, loadError, isDialogOpen, editedId, form, load, openCreate, openEdit, save, remove } = useCatalog({
  listPath: '/categories',
  adminPath: '/admin/categories',
  emptyForm: { name: '', sortOrder: 0, isActive: true },
  label: 'Category',
})
const { values, errors, generalError, isSending } = form
</script>

<template>
  <header class="top">
    <h1>Categories</h1>
    <el-button type="primary" @click="openCreate">Add category</el-button>
  </header>

  <StateBlock
    :loading="isLoading"
    :error="loadError"
    :empty="entries.length === 0"
    empty-title="No categories yet"
    empty-text="Sellers need at least one category to publish an item."
    @retry="load"
  >
    <el-table :data="entries">
      <el-table-column prop="name" label="Name" min-width="180" />
      <el-table-column prop="sortOrder" label="Position" width="100" />
      <el-table-column prop="onSaleCount" label="Items on sale" width="130" />
      <el-table-column label="Visible" width="100">
        <template #default="{ row }">
          <el-tag :type="row.isActive ? 'success' : 'info'" disable-transitions>{{ row.isActive ? 'Yes' : 'Hidden' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Actions" width="180" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">Edit</el-button>
          <el-button size="small" :disabled="row.itemCount > 0" @click="remove(row)">Delete</el-button>
        </template>
      </el-table-column>
    </el-table>
    <p class="hint muted">A category with items cannot be deleted. Hide it instead.</p>
  </StateBlock>

  <el-dialog v-model="isDialogOpen" :title="editedId === null ? 'Add category' : 'Edit category'">
    <el-form label-position="top" :disabled="isSending" @submit.prevent="save">
      <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" />
      <el-form-item label="Name" :error="errors.name" for="category-name">
        <el-input id="category-name" v-model="values.name" maxlength="50" />
      </el-form-item>
      <el-form-item label="Position in the list" :error="errors.sortOrder" for="category-position">
        <el-input-number id="category-position" v-model="values.sortOrder" :min="0" :max="999" />
      </el-form-item>
      <el-form-item>
        <el-switch v-model="values.isActive" active-text="Visible to users" />
      </el-form-item>
      <div class="buttons">
        <el-button @click="isDialogOpen = false">Cancel</el-button>
        <el-button type="primary" native-type="submit" :loading="isSending" :disabled="!values.name.trim()">Save category</el-button>
      </div>
    </el-form>
  </el-dialog>
</template>

<style scoped src="./catalog.css"></style>
