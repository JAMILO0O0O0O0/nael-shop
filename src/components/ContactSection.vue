<template>
  <div class="contact-section">
    <div class="contact-card">
      <h3><i class="fas fa-headset"></i> <span>{{ t('needHelp') }}</span></h3>
      <p>{{ t('helpText') }}</p>
      <div class="contact-detail">
        <i class="fas fa-phone-alt"></i>
        <span>+963 (940) 588‑781 <small>toll‑free</small></span>
      </div>
      <div class="contact-detail">
        <i class="fas fa-envelope"></i>
        <span>support@nael.shop</span>
      </div>
      <div class="contact-detail">
        <i class="fab fa-whatsapp" style="color: #25d366"></i>
        <span>
          <a
            :href="'https://wa.me/963940588781?text=' + message"
            target="_blank"
            rel="noopener"
            class="whatsapp-link"
          >
            <i class="fab fa-whatsapp"></i> +963 (940) 588‑781
          </a>
        </span>
      </div>
      <p style="margin-top: 0.8rem; font-size: 0.9rem; color: #475569">
        <i class="fab fa-whatsapp" style="color: #25d366"></i>
        <span>{{ t('whatsappHint') }}</span>
      </p>
    </div>

    <div class="contact-card">
      <h3><i class="fas fa-comment-dots"></i> <span>{{ t('contactFeedback') }}</span></h3>
      <p>{{ t('contactFeedbackText') }}</p>

      <div class="social-row">
        <a href="https://facebook.com/maazshop" target="_blank" rel="noopener" class="social-link facebook">
          <i class="fab fa-facebook-f"></i> Facebook
        </a>
        <a href="https://instagram.com/maazshop" target="_blank" rel="noopener" class="social-link instagram">
          <i class="fab fa-instagram"></i> Instagram
        </a>
      </div>

      <div class="contact-detail" style="margin-top: 0.6rem">
        <i class="fas fa-map-pin"></i>
        <span>{{ t('address') }}</span>
      </div>
      <div class="contact-detail">
        <i class="fas fa-clock"></i>
        <span>{{ t('hours') }}</span>
      </div>

      <div class="map-wrap">
        <iframe
          src="https://maps.google.com/maps?q=36.202552,37.141661&t=&z=15&ie=UTF8&iwloc=&output=embed"
          allowfullscreen=""
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
          title="MAAZ shop location"
          style="width: 100%; height: 100%; border: 0;"
        ></iframe>
        <div class="map-badge"><i class="fas fa-map-marker-alt"></i> NAEL · Syria</div>
      </div>
      <p class="map-note">
        <i class="fas fa-info-circle"></i> <span>{{ t('mapNote') }}</span>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
defineProps({
  t: { type: Function, required: true }
})
//href="https://wa.me/963940588781?text=Hello%20MAAZ%2C%20I%20need%20help%20with%20my%20order."
var message = ref("مرحبا نائل ! \nأود التواصل معك بخصوص المنتجات !");
</script>