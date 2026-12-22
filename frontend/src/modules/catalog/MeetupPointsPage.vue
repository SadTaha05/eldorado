<script setup>
import StateBlock from '@/components/StateBlock.vue'
import { useCatalog } from './useCatalog'

const { entries, isLoading, loadError, isDialogOpen, editedId, form, load, openCreate, openEdit, save, remove } = useCatalog({
  listPath: '/meetup-points',
  adminPath: '/admin/meetup-points',
  emptyForm: { name: '', description: '', isActive: true },
  label: 'Meet-up point',
})
const { values, errors, generalError, isSending } = form
</script>

<template>
  <header class="top">
    <h1>Meet-up points</h1>
    <el-button type="primary" @click="openCreate">Add meet-up point</el-button>
  </header>

  <StateBlock
    :loading="isLoading"
    :error="loadError"
    :empty="entries.length === 0"
    empty-title="No meet-up points yet"
    empty-text="Add public and well-lit places on campus."
    @retry="load"
  >
    <el-table :data="entries">
      <el-table-column prop="name" label="Name" min-width="190" />
      <el-table-column prop="description" label="How to find it" min-width="240" />
      <el-table-column label="Visible" width="100">
        <template #default="{ row }">
          <el-tag :type="row.isActive ? 'success' : 'info'" disable-transitions>{{ row.isActive ? 'Yes' : 'Hidden' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="Actions" width="180" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">Edit</el-button>
          <el-button size="small" @click="remove(row)">Delete</el-button>
        </template>
      </el-table-column>
    </el-table>
    <p class="hint muted">A place that items or orders use cannot be deleted. Hide it instead.</p>
  </StateBlock>

  <el-dialog v-model="isDialogOpen" :title="editedId === null ? 'Add meet-up point' : 'Edit meet-up point'">
    <el-form label-position="top" :disabled="isSending" @submit.prevent="save">
      <el-alert v-if="generalError" :title="generalError" type="error" show-icon :closable="false" />
      <el-form-item label="Name" :error="errors.name" for="point-name">
        <el-input id="point-name" v-model="values.name" maxlength="80" />
      </el-form-item>
      <el-form-item label="How to find it" :error="errors.description" for="point-description">
        <el-input id="point-description" v-model="values.description" type="textarea" :rows="3" maxlength="200" show-word-limit />
      </el-form-item>
      <el-form-item>
        <el-switch v-model="values.isActive" active-text="Visible to users" />
      </el-form-item>
      <div class="buttons">
        <el-button @click="isDialogOpen = false">Cancel</el-button>
        <el-button type="primary" native-type="submit" :loading="isSending" :disabled="!values.name.trim()">Save meet-up point</el-button>
      </div>
    </el-form>
  </el-dialog>
</template>

<style scoped src="./catalog.css"></style>
