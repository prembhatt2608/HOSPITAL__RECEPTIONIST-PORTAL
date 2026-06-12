/**
 * A Beautiful Mind Psychiatry & Sexology Clinic
 * Receptionist Desk Logic - Notification & Canvas Animated Neural System
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const patientForm = document.getElementById('patient-form');
  const clearFormBtn = document.getElementById('clear-form-btn');

  // Settings Elements
  const settingsModal = document.getElementById('settings-modal');
  const openSettingsBtn = document.getElementById('open-settings-btn');
  const closeSettingsBtn = document.getElementById('close-settings-btn');
  const saveSettingsBtn = document.getElementById('save-settings-btn');

  // Settings Configuration Inputs
  const configDoctorPhone = document.getElementById('config-doctor-phone');
  const configDoctorEmail = document.getElementById('config-doctor-email');
  const configDoctorTemplate = document.getElementById('config-doctor-template');
  const configPatientTemplate = document.getElementById('config-patient-template');
  const configEnablePatientWa = document.getElementById('config-enable-patient-wa');

  // Success Modal Elements
  const successModal = document.getElementById('success-modal');
  const closeSuccessBtn = document.getElementById('close-success-btn');
  const previewTextSpan = document.getElementById('preview-text');
  const notifyDoctorBtn = document.getElementById('notify-doctor-btn');
  const notifyPatientBtn = document.getElementById('notify-patient-btn');

  // Toast Container
  const toastContainer = document.getElementById('toast-container');

  // Default Template Definitions
  const defaultDoctorTemplate = `🩺 New Patient Arrived

Patient Name: {name}
Age: {age}
Gender: {gender}
Weight: {weight}
Mobile: {mobile}
Case Type: {case_type}
Symptoms: {symptoms}`;

  const defaultPatientTemplate = `Hello {name}, your appointment at A Beautiful Mind Clinic is confirmed. Thank you!`;

  // Load and apply config from localStorage or default
  const config = {
    method: localStorage.getItem('notify_method') || 'whatsapp',
    phone: localStorage.getItem('doctor_phone') || '+919016410838',
    email: localStorage.getItem('doctor_email') || 'drvishalbhatt@email.com',
    enablePatientWa: localStorage.getItem('enable_patient_wa') !== 'false',
    doctorTemplate: localStorage.getItem('doctor_template') || defaultDoctorTemplate,
    patientTemplate: localStorage.getItem('patient_template') || defaultPatientTemplate
  };

  // Clean and format phone numbers properly
  const cleanPhoneNumber = (phone) => {
    let cleaned = phone.replace(/[^\d]/g, '');
    if (cleaned.length === 10) {
      cleaned = '91' + cleaned;
    }
    return cleaned;
  };

  // Helper to format templates with patient details
  const formatTemplate = (template, patientData) => {
    return template
      .replace(/{name}/g, patientData.name || '')
      .replace(/{age}/g, patientData.age || '')
      .replace(/{gender}/g, patientData.gender || '')
      .replace(/{weight}/g, patientData.weight || '')
      .replace(/{mobile}/g, patientData.mobile || '')
      .replace(/{case_type}/g, patientData.case_type || '')
      .replace(/{symptoms}/g, patientData.symptoms || '');
  };

  // Initialize UI configuration fields with saved values
  const initConfigFields = () => {
    configDoctorPhone.value = config.phone;
    configDoctorEmail.value = config.email;
    configDoctorTemplate.value = config.doctorTemplate;
    configPatientTemplate.value = config.patientTemplate;
    configEnablePatientWa.checked = config.enablePatientWa;

    // Set initial visibility of patient template setting
    const patientTemplateGroup = document.getElementById('patient-template-group');
    if (config.enablePatientWa) {
      patientTemplateGroup.style.display = 'block';
    } else {
      patientTemplateGroup.style.display = 'none';
    }

    const methodRadio = document.querySelector(`input[name="notify-method"][value="${config.method}"]`);
    if (methodRadio) {
      methodRadio.checked = true;
    }
  };

  initConfigFields();

  // Toggle patient template visibility in settings when checkbox changes
  configEnablePatientWa.addEventListener('change', () => {
    const patientTemplateGroup = document.getElementById('patient-template-group');
    if (configEnablePatientWa.checked) {
      patientTemplateGroup.style.display = 'block';
    } else {
      patientTemplateGroup.style.display = 'none';
    }
  });

  // Settings Modal actions
  const toggleModal = (modal, show) => {
    if (show) {
      modal.classList.add('active');
    } else {
      modal.classList.remove('active');
    }
  };

  openSettingsBtn.addEventListener('click', () => toggleModal(settingsModal, true));
  closeSettingsBtn.addEventListener('click', () => toggleModal(settingsModal, false));

  // Close modal when clicking outside content area
  window.addEventListener('click', (e) => {
    if (e.target === settingsModal) toggleModal(settingsModal, false);
    if (e.target === successModal) toggleModal(successModal, false);
  });

  // Save Config action
  saveSettingsBtn.addEventListener('click', () => {
    const selectedMethod = document.querySelector('input[name="notify-method"]:checked').value;
    const phoneVal = configDoctorPhone.value.trim();
    const emailVal = configDoctorEmail.value.trim();

    // Basic Validation for Settings Config
    if (selectedMethod === 'whatsapp' || selectedMethod === 'both') {
      if (!phoneVal || phoneVal.length < 8) {
        showToast('⚠️ Please enter a valid doctor mobile number with country code.', 'error');
        return;
      }
    }
    if (selectedMethod === 'email' || selectedMethod === 'both') {
      if (!emailVal || !emailVal.includes('@')) {
        showToast('⚠️ Please enter a valid email address.', 'error');
        return;
      }
    }

    const doctorTemplateVal = configDoctorTemplate.value.trim();
    const patientTemplateVal = configPatientTemplate.value.trim();
    const enablePatientWaVal = configEnablePatientWa.checked;

    if (!doctorTemplateVal) {
      showToast('⚠️ Please enter a doctor message template.', 'error');
      return;
    }
    if (enablePatientWaVal && !patientTemplateVal) {
      showToast('⚠️ Please enter a patient message template.', 'error');
      return;
    }

    config.method = selectedMethod;
    config.phone = phoneVal;
    config.email = emailVal;
    config.doctorTemplate = doctorTemplateVal;
    config.patientTemplate = patientTemplateVal;
    config.enablePatientWa = enablePatientWaVal;

    localStorage.setItem('notify_method', selectedMethod);
    localStorage.setItem('doctor_phone', phoneVal);
    localStorage.setItem('doctor_email', emailVal);
    localStorage.setItem('doctor_template', doctorTemplateVal);
    localStorage.setItem('patient_template', patientTemplateVal);
    localStorage.setItem('enable_patient_wa', enablePatientWaVal);

    toggleModal(settingsModal, false);
    showToast('⚙️ Settings saved successfully!', 'success');
  });

  // Clear Form handler
  const clearForm = () => {
    patientForm.reset();

    // Clear validation states
    const formGroups = patientForm.querySelectorAll('.form-group');
    formGroups.forEach(group => group.classList.remove('has-error'));

    showToast('🧹 Form cleared', 'info');
  };

  clearFormBtn.addEventListener('click', clearForm);

  // Form Validation and Submission
  patientForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Input Fields
    const pName = document.getElementById('patient-name');
    const pAge = document.getElementById('patient-age');
    const pGender = document.querySelector('input[name="gender"]:checked');
    const pWeight = document.getElementById('patient-weight');
    const pMobile = document.getElementById('patient-mobile');
    const pCaseType = document.querySelector('input[name="case-type"]:checked');
    const pSymptoms = document.getElementById('patient-symptoms');

    let isValid = true;

    // Reset error classes
    patientForm.querySelectorAll('.form-group').forEach(group => group.classList.remove('has-error'));

    // Validate Name
    if (!pName.value.trim() || pName.value.trim().length < 2) {
      setError(pName);
      isValid = false;
    }

    // Validate Age
    const ageVal = parseInt(pAge.value);
    if (isNaN(ageVal) || ageVal < 1 || ageVal > 120) {
      setError(pAge);
      isValid = false;
    }

    // Validate Weight (Optional, but if filled, must be valid)
    if (pWeight.value.trim()) {
      const weightVal = parseFloat(pWeight.value);
      if (isNaN(weightVal) || weightVal < 1 || weightVal > 250) {
        setError(pWeight);
        isValid = false;
      }
    }

    // Validate Mobile
    const mobilePattern = /^[0-9\s+-]{10,15}$/;
    if (!pMobile.value.trim() || !mobilePattern.test(pMobile.value.trim().replace(/\s/g, ''))) {
      setError(pMobile);
      isValid = false;
    }

    // Validate Symptoms
    if (!pSymptoms.value.trim() || pSymptoms.value.trim().length < 3) {
      setError(pSymptoms);
      isValid = false;
    }

    if (!isValid) {
      showToast('⚠️ Please correct validation errors on the form.', 'error');
      return;
    }

    // Form Valid - Construct message content
    const weightStr = pWeight.value.trim() ? `${pWeight.value.trim()} kg` : 'Not Specified';

    const patientDetails = {
      name: pName.value.trim(),
      age: pAge.value.trim(),
      gender: pGender.value,
      weight: weightStr,
      mobile: pMobile.value.trim(),
      case_type: pCaseType.value,
      symptoms: pSymptoms.value.trim()
    };

    const doctorMsg = formatTemplate(config.doctorTemplate, patientDetails);
    const patientMsg = formatTemplate(config.patientTemplate, patientDetails);

    // Display Success Feedback UI & Dispatch notification trigger
    triggerNotifications(doctorMsg, patientMsg, patientDetails);
  });

  const setError = (element) => {
    const group = element.closest('.form-group');
    if (group) {
      group.classList.add('has-error');
    }
  };

  const showToast = (message, type = 'info') => {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  // Variables to hold current dispatch state for success modal buttons
  let activeDoctorUrl = '';
  let activePatientUrl = '';
  let activeDoctorMethod = '';
  let doctorMailSubject = '';
  let doctorMailBody = '';

  // Trigger WhatsApp or Email Dispatch
  const triggerNotifications = (doctorMsg, patientMsg, patientDetails) => {
    // 1. Prepare visual preview text in the success modal
    previewTextSpan.textContent = doctorMsg;
    toggleModal(successModal, true);

    const cleanDocPhone = cleanPhoneNumber(config.phone);
    const cleanPatPhone = cleanPhoneNumber(patientDetails.mobile);

    // Formatted message encoded for URL execution
    const encodedDoctorMsg = encodeURIComponent(doctorMsg);
    const encodedPatientMsg = encodeURIComponent(patientMsg);

    // Doctor URLs
    activeDoctorMethod = config.method;
    if (config.method === 'whatsapp') {
      activeDoctorUrl = `https://wa.me/${cleanDocPhone}?text=${encodedDoctorMsg}`;
    }
    else if (config.method === 'email') {
      doctorMailSubject = `🩺 New Patient Arrived - ${encodeURIComponent(patientDetails.name)}`;
      doctorMailBody = encodedDoctorMsg;
      activeDoctorUrl = `mailto:${config.email}?subject=${doctorMailSubject}&body=${doctorMailBody}`;
    }
    else if (config.method === 'both') {
      activeDoctorUrl = `https://wa.me/${cleanDocPhone}?text=${encodedDoctorMsg}`;
      doctorMailSubject = `🩺 New Patient Arrived - ${encodeURIComponent(patientDetails.name)}`;
      doctorMailBody = encodedDoctorMsg;
    }

    // Patient URL
    activePatientUrl = `https://wa.me/${cleanPatPhone}?text=${encodedPatientMsg}`;

    // Adjust button display logic depending on configuration
    const actionsRow = notifyPatientBtn.closest('.modal-actions-row');
    if (config.enablePatientWa) {
      notifyPatientBtn.style.display = 'inline-flex';
      actionsRow.classList.remove('single-btn');
    } else {
      notifyPatientBtn.style.display = 'none';
      actionsRow.classList.add('single-btn');
    }

    // 2. Auto Dispatch depending on configuration channels
    setTimeout(() => {
      if (config.method === 'whatsapp') {
        window.open(activeDoctorUrl, '_blank');
      }
      else if (config.method === 'email') {
        window.location.href = activeDoctorUrl;
      }
      else if (config.method === 'both') {
        window.open(activeDoctorUrl, '_blank');
        setTimeout(() => {
          window.location.href = `mailto:${config.email}?subject=${doctorMailSubject}&body=${doctorMailBody}`;
        }, 800);
      }
    }, 1200);
  };

  // Button Listeners for Success Modal actions
  notifyDoctorBtn.addEventListener('click', () => {
    if (activeDoctorMethod === 'whatsapp') {
      window.open(activeDoctorUrl, '_blank');
    } else if (activeDoctorMethod === 'email') {
      window.location.href = activeDoctorUrl;
    } else if (activeDoctorMethod === 'both') {
      window.open(activeDoctorUrl, '_blank');
      setTimeout(() => {
        window.location.href = `mailto:${config.email}?subject=${doctorMailSubject}&body=${doctorMailBody}`;
      }, 800);
    }
  });

  notifyPatientBtn.addEventListener('click', () => {
    window.open(activePatientUrl, '_blank');
  });

  closeSuccessBtn.addEventListener('click', () => {
    toggleModal(successModal, false);
    // Auto reset the form after successful notify dispatch
    patientForm.reset();
  });

  // ==========================================
  // ANIMATED NEURAL/SYNAPSE BACKGROUND CANVAS
  // ==========================================
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  // Handle Resize
  window.addEventListener('resize', () => {
    width = (canvas.width = window.innerWidth);
    height = (canvas.height = window.innerHeight);
  });

  // Neural Particle Class
  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      // Very slow float speed suitable for clinic environment
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.radius = Math.random() * 2.5 + 1;
      // Select between medical blue, medical pink, or light indigo
      const colors = ['rgba(27, 117, 188, 0.45)', 'rgba(233, 30, 99, 0.35)', 'rgba(165, 180, 252, 0.4)'];
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Bounce boundaries
      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.shadowBlur = 0; // Reset shadow for lines
    }
  }

  // Generate Particle Array
  const particles = [];
  const particleCount = Math.min(65, Math.floor((width * height) / 18000)); // Responsive count

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  // Draw connecting synapses
  const connectParticles = () => {
    const maxDistance = 140;

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDistance) {
          // Fade connection line based on proximity
          const alpha = (1 - dist / maxDistance) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);

          // Connect using gradient
          const grad = ctx.createLinearGradient(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
          grad.addColorStop(0, particles[i].color.replace(/[\d\.]+\)$/, `${alpha})`));
          grad.addColorStop(1, particles[j].color.replace(/[\d\.]+\)$/, `${alpha})`));

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  };

  // Animation Loop
  const animate = () => {
    ctx.clearRect(0, 0, width, height);

    // Update & Draw Particles
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    // Draw lines
    connectParticles();

    requestAnimationFrame(animate);
  };

  animate();
});
