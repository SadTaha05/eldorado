<script setup>
// Student ID and home country. Used at registration and after a rejection.
import { COUNTRIES } from '@/utils/countries'

defineProps({ errors: { type: Object, required: true } })
const studentId = defineModel('studentId', { type: String, required: true })
const homeCountry = defineModel('homeCountry', { type: String, required: true })
</script>

<template>
  <el-form-item label="NUIST student ID" :error="errors.studentId" for="studentId">
    <el-input id="studentId" v-model="studentId" inputmode="numeric" maxlength="12" placeholder="12 digits" />
  </el-form-item>
  <el-form-item label="Home country" :error="errors.homeCountry" for="homeCountry">
    <el-select id="homeCountry" v-model="homeCountry" filterable placeholder="Type to search">
      <el-option v-for="country in COUNTRIES" :key="country.code" :label="country.name" :value="country.code" />
    </el-select>
  </el-form-item>
</template>
