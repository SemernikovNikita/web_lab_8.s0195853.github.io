document.addEventListener('DOMContentLoaded',function(){
        const openFormBtn = document.getElementById('openFormBtn');
        const closeFormBtn = document.getElementById('closeFormBtn');
        const popupOverlay = document.getElementById('popupOverlay');
        const feedbackForm = document.getElementById('feedbackForm');
        const submitBtn = document.getElementById('submitBtn');
        const successMessage = document.getElementById('successMessage');
        const errorMessage = document.getElementById('errorMessage');
        
        const STORAGE_KEY = 'feedbackFormData';
        
        openFormBtn.addEventListener('click', () => {
            openForm();
        });
        closeFormBtn.addEventListener('click', () => {
            closeForm();
        });
        feedbackForm.addEventListener('submit', (e) => {
            e.preventDefault();
            submitForm();
        });
        
        window.addEventListener('popstate', (e) => {
            if (popupOverlay.classList.contains('active')) {
                closeForm();
            }
        });
        function openForm() {
            popupOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
            history.pushState({ formOpen: true }, '', '#feedback-form');
            restoreFormData();
            hideMessages();
        }

        function closeForm() {
            popupOverlay.classList.remove('active');
            document.body.style.overflow = 'auto';
            if (history.state && history.state.formOpen) {
                history.back();
            }
        }

        function saveFormData() {
            const formData = {
                fullName: document.getElementById('fullName').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                organization: document.getElementById('organization').value,
                message: document.getElementById('message').value,
                privacyPolicy: document.getElementById('privacyPolicy').checked
            };
            
            localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
        }

        function restoreFormData() {
            const savedData = localStorage.getItem(STORAGE_KEY);
            
            if (savedData) {
                const formData = JSON.parse(savedData);
                
                document.getElementById('fullName').value = formData.fullName || '';
                document.getElementById('email').value = formData.email || '';
                document.getElementById('phone').value = formData.phone || '';
                document.getElementById('organization').value = formData.organization || '';
                document.getElementById('message').value = formData.message || '';
                document.getElementById('privacyPolicy').checked = formData.privacyPolicy || false;
            }
        }

        function clearFormData() {
            localStorage.removeItem(STORAGE_KEY);
            feedbackForm.reset();
        }

        function hideMessages() {
            successMessage.style.display = 'none';
            errorMessage.style.display = 'none';
        }

        function submitForm() {
            saveFormData();
            
            const formData = new FormData(feedbackForm);
            const data = {
                fullName: formData.get('fullName'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                organization: formData.get('organization'),
                message: formData.get('message'),
                privacyPolicy: formData.get('privacyPolicy') === 'on'
            };
            
            submitBtn.disabled = true;
            submitBtn.textContent = 'Отправка...';
            
            fetch('https://formcarry.com/s/sZ1WwW-HhtP', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(data)
            })
            .then(response => {
                if (response.ok) {
                    successMessage.style.display = 'block';
                    errorMessage.style.display = 'none';
                    clearFormData();
                    setTimeout(() => {
                        closeForm();
                    }, 3000);
                } else {
                    throw new Error('Ошибка отправки формы');
                }
            })
            .catch(error => {
                console.error('Ошибка:', error);
                successMessage.style.display = 'none';
                errorMessage.style.display = 'block';
            })
            .finally(() => {

                submitBtn.disabled = false;
                submitBtn.textContent = 'Отправить';
            });
        
        feedbackForm.addEventListener('input', () => {
            saveFormData();
        });
        }
    });