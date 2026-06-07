<template>
  <footer class="footer py-16">
    <v-container>
      <div class="mb-8">
        <div class="d-flex align-center ga-2 mb-4">
          <div class="footer-logo-icon">
            <v-icon icon="mdi-truck-fast" size="18" color="white" />
          </div>
          <span class="text-white font-weight-bold text-h6">FleetPredict</span>
        </div>
        <p class="text-grey text-body-2" style="max-width: 420px;">
          AI-powered fleet management for smarter fuel efficiency and proactive maintenance.
        </p>
      </div>
      <v-divider color="rgba(255,255,255,0.1)" class="mb-6" />
      <div class="text-center text-md-left">
        <span class="text-grey text-body-2">
          &copy; {{ new Date().getFullYear() }} FleetPredict. Conestoga College Capstone Project.
        </span>
      </div>
    </v-container>
  </footer>
</template>

<script setup lang="ts">
</script>

<style scoped>
.footer {
  background: #020617;
}

.footer-logo-icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.text-grey {
  color: rgba(255, 255, 255, 0.5);
}
</style>
