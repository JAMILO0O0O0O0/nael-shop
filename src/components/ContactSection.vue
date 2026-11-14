<template>
  <div class="contact-section">
    <div class="contact-card">
      <h3><i class="fas fa-headset"></i> <span>{{ t('needHelp') }}</span></h3>
      <p>{{ t('helpText') }}</p>
      <div class="contact-detail">
        <i class="fas fa-phone-alt"></i>
        <span>+1 (800) 123‑4567 <small>toll‑free</small></span>
      </div>
      <div class="contact-detail">
        <i class="fas fa-envelope"></i>
        <span>support@maaz.shop</span>
      </div>
      <div class="contact-detail">
        <i class="fab fa-whatsapp" style="color: #25d366"></i>
        <span>
          <a
            href="https://wa.me/15559876543?text=Hello%20MAAZ%2C%20I%20need%20help%20with%20my%20order."
            target="_blank"
            rel="noopener"
            class="whatsapp-link"
          >
            <i class="fab fa-whatsapp"></i> +1 (555) 987‑6543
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
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.215275842001!2d-74.00601508459468!3d40.71277597933019!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25a165bedccab%3A0x2cb2ddf003cd2b!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2sus!4v1690000000000!5m2!1sen!2sus"
          allowfullscreen=""
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
          title="MAAZ shop location"
        ></iframe>
        <div class="map-badge"><i class="fas fa-map-marker-alt"></i> MAAZ · NYC</div>
      </div>
      <p class="map-note">
        <i class="fas fa-info-circle"></i> <span>{{ t('mapNote') }}</span>
      </p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  t: { type: Function, required: true }
})
</script>