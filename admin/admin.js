// ========================================
// IMPORTS
// ========================================
import { db } from "../firebase-config.js";
import { 
    collection, 
    addDoc, 
    serverTimestamp,
    getDocs,
    getDoc,
    query,
    orderBy,
    deleteDoc,
    doc,
    updateDoc,
    where
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// ========================================
// CONFIGURATION
// ========================================
const CLOUD_NAME = "dzyjfg62y";
const UPLOAD_PRESET = "restaurant_preset"; 
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

// ========================================
// DOM REFERENCES
// ========================================
const menuForm = document.getElementById("menuForm");
const submitBtn = document.getElementById("submitBtn");
const statusMessage = document.getElementById("statusMessage");
const foodImage = document.getElementById("foodImage");
const imagePreview = document.getElementById("imagePreview");
const previewImg = document.getElementById("previewImg");
const removeImage = document.getElementById("removeImage");
const uploadPlaceholder = document.getElementById("uploadPlaceholder");
const uploadProgress = document.getElementById("uploadProgress");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const foodName = document.getElementById("foodName");
const foodDescription = document.getElementById("foodDescription");
const foodCategory = document.getElementById("foodCategory");
const foodPrice = document.getElementById("foodPrice");
const foodSpecial = document.getElementById("foodSpecial");
const foodAvailable = document.getElementById("foodAvailable");
const editId = document.getElementById("editId");
const cancelEdit = document.getElementById("cancelEdit");
const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const nameCount = document.getElementById("nameCount");
const descCount = document.getElementById("descCount");
const foodList = document.getElementById("foodList");
const searchFood = document.getElementById("searchFood");
const filterCategory = document.getElementById("filterCategory");
const filterStatus = document.getElementById("filterStatus");
const refreshList = document.getElementById("refreshList");
const totalItems = document.getElementById("totalItems");
const activeItems = document.getElementById("activeItems");
const toast = document.getElementById("toast");
const toastMessage = document.querySelector(".toast-message");
const toastIcon = document.querySelector(".toast-icon");

// ========================================
// DELETE MODAL
// ========================================
const deleteModal = document.getElementById("deleteModal");
const deleteItemName = document.getElementById("deleteItemName");
const confirmDelete = document.getElementById("confirmDelete");
const cancelDelete = document.getElementById("cancelDelete");
const closeModal = document.getElementById("closeModal");
let deleteTargetId = null;

// ========================================
// TAB SWITCHING
// ========================================
document.querySelectorAll('.sidebar-item').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const tab = btn.dataset.tab;
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.getElementById(`tab-${tab}`).classList.add('active');
        
        if (tab === 'list') {
            loadFoodList();
        }
    });
});

// ========================================
// IMAGE PREVIEW
// ========================================
foodImage.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            imagePreview.style.display = 'block';
            uploadPlaceholder.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }
});

removeImage.addEventListener('click', () => {
    foodImage.value = '';
    imagePreview.style.display = 'none';
    uploadPlaceholder.style.display = 'block';
    previewImg.src = '';
});

// ========================================
// CHARACTER COUNTERS
// ========================================
foodName.addEventListener('input', () => {
    nameCount.textContent = foodName.value.length;
});

foodDescription.addEventListener('input', () => {
    descCount.textContent = foodDescription.value.length;
});

// ========================================
// SHOW TOAST
// ========================================
function showToast(message, type = 'success') {
    const icons = {
        success: '✅',
        error: '❌',
        loading: '⏳',
        info: 'ℹ️',
        warning: '⚠️'
    };
    toastIcon.textContent = icons[type] || 'ℹ️';
    toastMessage.textContent = message;
    toast.style.display = 'flex';
    toast.style.borderColor = type === 'success' ? 'var(--accent-green)' : 
                             type === 'error' ? 'var(--accent-red)' : 
                             type === 'warning' ? 'var(--accent-gold)' :
                             'var(--accent-blue)';
    
    setTimeout(() => {
        toast.style.animation = 'toastSlideIn 0.5s ease reverse';
        setTimeout(() => {
            toast.style.display = 'none';
            toast.style.animation = '';
        }, 500);
    }, 4000);
}

// ========================================
// UPDATE STATUS
// ========================================
function updateStatus(message, type = 'loading') {
    statusMessage.textContent = message;
    statusMessage.className = 'status-message show ' + type;
}

// ========================================
// SIMULATE UPLOAD PROGRESS
// ========================================
function simulateProgress() {
    uploadProgress.style.display = 'block';
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
        }
        progressFill.style.width = progress + '%';
        progressText.textContent = Math.round(progress) + '%';
    }, 200);
    return interval;
}

// ========================================
// RESET FORM
// ========================================
function resetForm() {
    menuForm.reset();
    editId.value = '';
    cancelEdit.style.display = 'none';
    formTitle.textContent = '➕ አዲስ ምግብ ያስገቡ';
    formSubtitle.textContent = 'የምግቡን መረጃ እና ፎቶ ይሙሉ';
    submitBtn.querySelector('span:first-child').textContent = '📤 አስገባ';
    imagePreview.style.display = 'none';
    uploadPlaceholder.style.display = 'block';
    uploadProgress.style.display = 'none';
    progressFill.style.width = '0%';
    nameCount.textContent = '0';
    descCount.textContent = '0';
    foodAvailable.checked = true;
    foodSpecial.checked = false;
    statusMessage.className = 'status-message';
    statusMessage.textContent = '';
}

// ========================================
// LOAD DATA INTO FORM FOR EDIT
// ========================================
function loadDataIntoForm(item) {
    foodName.value = item.name || '';
    foodCategory.value = item.category || '';
    foodPrice.value = item.price || '';
    foodDescription.value = item.description || '';
    foodSpecial.checked = item.isSpecial || false;
    foodAvailable.checked = item.isAvailable !== false;
    editId.value = item.id;
    nameCount.textContent = item.name?.length || 0;
    descCount.textContent = item.description?.length || 0;
    
    // Show existing image
    if (item.imageUrl) {
        previewImg.src = item.imageUrl;
        imagePreview.style.display = 'block';
        uploadPlaceholder.style.display = 'none';
    }
    
    // Update form UI
    formTitle.textContent = '✏️ ምግብ ያስተካክሉ';
    formSubtitle.textContent = 'የምግቡን መረጃ ያሻሽሉ';
    submitBtn.querySelector('span:first-child').textContent = '💾 ያሻሽሉ';
    cancelEdit.style.display = 'inline-block';
    
    // Switch to add tab
    document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));
    document.querySelector('[data-tab="add"]').classList.add('active');
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById('tab-add').classList.add('active');
    
    // Scroll to form
    document.querySelector('.admin-main').scrollTop = 0;
}

// ========================================
// CANCEL EDIT
// ========================================
cancelEdit.addEventListener('click', resetForm);

// ========================================
// SUBMIT FORM (CREATE / UPDATE)
// ========================================
menuForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const name = foodName.value.trim();
    const price = parseFloat(foodPrice.value);
    const category = foodCategory.value;
    const description = foodDescription.value.trim();
    const imageFile = foodImage.files[0];
    const isSpecial = foodSpecial.checked;
    const isAvailable = foodAvailable.checked;
    const isEditing = editId.value !== '';

    // Validation
    if (!name) {
        updateStatus('⚠️ እባክዎ የምግብ ስም ያስገቡ', 'error');
        showToast('የምግብ ስም ያስፈልጋል', 'error');
        return;
    }
    
    if (!category) {
        updateStatus('⚠️ እባክዎ ምድብ ይምረጡ', 'error');
        showToast('ምድብ ያስፈልጋል', 'error');
        return;
    }
    
    if (isNaN(price) || price <= 0) {
        updateStatus('⚠️ እባክዎ ትክክለኛ ዋጋ ያስገቡ', 'error');
        showToast('ትክክለኛ ዋጋ ያስፈልጋል', 'error');
        return;
    }

    submitBtn.disabled = true;
    submitBtn.querySelector('span:first-child').textContent = '⏳ እየተሰራ...';
    submitBtn.querySelector('.btn-spinner').style.display = 'inline-block';
    
    updateStatus('⏳ እየተሰራ ነው...', 'loading');

    try {
        let imageUrl = null;
        
        // Only upload if there's a new image
        if (imageFile) {
            updateStatus('⏳ ፎቶው ወደ Cloudinary እየተሰቀለ ነው...', 'loading');
            showToast('ፎቶው እየተሰቀለ ነው...', 'loading');
            
            const progressInterval = simulateProgress();
            
            const formData = new FormData();
            formData.append("file", imageFile);
            formData.append("upload_preset", UPLOAD_PRESET);

            const cloudinaryResponse = await fetch(CLOUDINARY_URL, {
                method: "POST",
                body: formData
            });

            clearInterval(progressInterval);
            progressFill.style.width = '100%';
            progressText.textContent = '100%';

            if (!cloudinaryResponse.ok) {
                const errorData = await cloudinaryResponse.json();
                throw new Error(errorData.error?.message || 'Cloudinary upload failed');
            }

            const cloudinaryData = await cloudinaryResponse.json();
            imageUrl = cloudinaryData.secure_url;
        }

        if (isEditing) {
            // ============================================
            // UPDATE (Edit)
            // ============================================
            updateStatus('💾 ወደ Firestore እየተሻሻለ ነው...', 'loading');
            
            const docRef = doc(db, "menuItems", editId.value);
            const updateData = {
                name: name,
                price: price,
                category: category,
                description: description || '',
                isSpecial: isSpecial,
                isAvailable: isAvailable,
                updatedAt: serverTimestamp()
            };
            
            // Only update image if new one was uploaded
            if (imageUrl) {
                updateData.imageUrl = imageUrl;
            }
            
            await updateDoc(docRef, updateData);
            
            updateStatus('✅ ምግቡ በተሳካ ሁኔታ ተሻሽሏል! 🎉', 'success');
            showToast(`"${name}" ተሻሽሏል! ✅`, 'success');
            
        } else {
            // ============================================
            // CREATE (Add New)
            // ============================================
            if (!imageUrl) {
                throw new Error('ፎቶ ያስፈልጋል');
            }
            
            updateStatus('💾 ወደ Firestore እየተጻፈ ነው...', 'loading');
            
            await addDoc(collection(db, "menuItems"), {
                name: name,
                price: price,
                category: category,
                description: description || '',
                imageUrl: imageUrl,
                isAvailable: isAvailable,
                isSpecial: isSpecial,
                createdAt: serverTimestamp()
            });
            
            updateStatus('✅ ምግቡ በተሳካ ሁኔታ ታክሏል! 🎉', 'success');
            showToast(`"${name}" ተጨምሯል! 🎉`, 'success');
        }
        
        // Reset form
        resetForm();
        
        // Reload list
        loadFoodList();
        updateStats();

    } catch (error) {
        console.error("🚨 Error:", error);
        updateStatus(`❌ ስህተት: ${error.message}`, 'error');
        showToast(`ስህተት: ${error.message}`, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector('span:first-child').textContent = isEditing ? '💾 ያሻሽሉ' : '📤 አስገባ';
        submitBtn.querySelector('.btn-spinner').style.display = 'none';
        uploadProgress.style.display = 'none';
    }
});

// ========================================
// DELETE FOOD
// ========================================
async function deleteFood(id, name) {
    try {
        await deleteDoc(doc(db, "menuItems", id));
        showToast(`"${name}" ተሰርዟል! 🗑️`, 'success');
        loadFoodList();
        updateStats();
    } catch (error) {
        console.error("Delete error:", error);
        showToast(`ስህተት: ${error.message}`, 'error');
    }
}

// ========================================
// TOGGLE AVAILABILITY
// ========================================
async function toggleAvailability(id, currentStatus, name) {
    try {
        const docRef = doc(db, "menuItems", id);
        await updateDoc(docRef, {
            isAvailable: !currentStatus,
            updatedAt: serverTimestamp()
        });
        showToast(`"${name}" ${!currentStatus ? '🟢 ተከፍቷል' : '🔴 ተዘግቷል'}`, 'info');
        loadFoodList();
        updateStats();
    } catch (error) {
        console.error("Toggle error:", error);
        showToast(`ስህተት: ${error.message}`, 'error');
    }
}

// ========================================
// LOAD FOOD LIST
// ========================================
async function loadFoodList() {
    try {
        foodList.innerHTML = '<div class="loading-state">⏳ እየጫነ...</div>';
        
        const q = query(collection(db, "menuItems"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        
        let items = [];
        querySnapshot.forEach((doc) => {
            items.push({ id: doc.id, ...doc.data() });
        });
        
        // Filter
        const search = searchFood.value.toLowerCase();
        const category = filterCategory.value;
        const status = filterStatus.value;
        
        let filtered = items;
        if (search) {
            filtered = filtered.filter(item => 
                item.name?.toLowerCase().includes(search) ||
                item.description?.toLowerCase().includes(search)
            );
        }
        if (category !== 'all') {
            filtered = filtered.filter(item => item.category === category);
        }
        if (status !== 'all') {
            const isAvailable = status === 'available';
            filtered = filtered.filter(item => item.isAvailable === isAvailable);
        }
        
        if (filtered.length === 0) {
            foodList.innerHTML = `
                <div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-secondary);">
                    📭 ምንም ምግብ አልተገኘም
                </div>
            `;
            window._menuItems = items;
            updateStats();
            return;
        }
        
        foodList.innerHTML = filtered.map(item => `
            <div class="food-card">
                <img src="${item.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image'}" 
                     alt="${item.name}" 
                     class="food-card-image"
                     loading="lazy"
                     onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
                <div class="food-card-body">
                    <h4>${item.name || 'Unnamed'}</h4>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
                        <span class="food-card-price">ETB ${(item.price || 0).toFixed(2)}</span>
                        <span class="food-card-category">${item.category || 'Uncategorized'}</span>
                    </div>
                    <div class="food-card-status">
                        <span class="${item.isAvailable ? 'active' : 'inactive'}">
                            ${item.isAvailable ? '🟢 ንቁ' : '🔴 የተዘጋ'}
                        </span>
                        ${item.isSpecial ? ' ⭐ ልዩ' : ''}
                    </div>
                    <div class="food-card-actions">
                        <button class="btn-edit" data-id="${item.id}">✏️ አስተካክል</button>
                        <button class="btn-delete" data-id="${item.id}" data-name="${item.name}">🗑️ ሰርዝ</button>
                        <button class="btn-toggle ${item.isAvailable ? '' : 'off'}" data-id="${item.id}" data-status="${item.isAvailable}">
                            ${item.isAvailable ? '🔓 ዝጋ' : '🔓 ክፈት'}
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Attach event listeners
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const item = items.find(i => i.id === id);
                if (item) loadDataIntoForm(item);
            });
        });
        
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const name = btn.dataset.name || 'ይህ ምግብ';
                deleteTargetId = id;
                deleteItemName.textContent = name;
                deleteModal.style.display = 'flex';
            });
        });
        
        document.querySelectorAll('.btn-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const status = btn.dataset.status === 'true';
                const item = items.find(i => i.id === id);
                toggleAvailability(id, status, item?.name || 'ምግብ');
            });
        });
        
        window._menuItems = items;
        updateStats();
        
    } catch (error) {
        console.error("Error loading list:", error);
        foodList.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--accent-red);">
            ❌ ስህተት: ${error.message}
        </div>`;
    }
}

// ========================================
// UPDATE STATS
// ========================================
function updateStats() {
    const items = window._menuItems || [];
    totalItems.textContent = items.length;
    activeItems.textContent = items.filter(i => i.isAvailable).length;
}

// ========================================
// MODAL CONTROLS
// ========================================
function closeDeleteModal() {
    deleteModal.style.display = 'none';
    deleteTargetId = null;
}

cancelDelete.addEventListener('click', closeDeleteModal);
closeModal.addEventListener('click', closeDeleteModal);
deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteModal();
});

confirmDelete.addEventListener('click', async () => {
    if (deleteTargetId) {
        const item = window._menuItems?.find(i => i.id === deleteTargetId);
        await deleteFood(deleteTargetId, item?.name || 'ምግብ');
        closeDeleteModal();
    }
});

// ========================================
// SEARCH & FILTER
// ========================================
searchFood.addEventListener('input', loadFoodList);
filterCategory.addEventListener('change', loadFoodList);
filterStatus.addEventListener('change', loadFoodList);
refreshList.addEventListener('click', loadFoodList);

// ========================================
// TEST UPLOAD
// ========================================
document.getElementById('testUpload')?.addEventListener('click', async () => {
    try {
        updateStatus('🧪 Cloudinary እየተፈተሽ ነው...', 'loading');
        const response = await fetch(CLOUDINARY_URL, {
            method: 'POST',
            body: new FormData()
        });
        if (response.status === 400) {
            updateStatus('✅ Cloudinary ተገናኝቷል', 'success');
            showToast('Cloudinary ተገናኝቷል ✅', 'success');
        }
    } catch (error) {
        updateStatus('❌ Cloudinary አልተገናኘም', 'error');
        showToast('Cloudinary አልተገናኘም ❌', 'error');
    }
});

// ========================================
// ONLINE STATUS
// ========================================
function updateOnlineStatus() {
    const status = document.getElementById('onlineStatus');
    if (navigator.onLine) {
        status.textContent = '🟢 መስመር ላይ';
        status.style.color = 'var(--accent-green)';
    } else {
        status.textContent = '🔴 ከመስመር ውጭ';
        status.style.color = 'var(--accent-red)';
    }
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);

// ========================================
// KEYBOARD SHORTCUTS
// ========================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (deleteModal.style.display === 'flex') closeDeleteModal();
        if (editId.value !== '') resetForm();
    }
});

// ========================================
// INITIALIZE
// ========================================
updateOnlineStatus();
loadFoodList();

console.log('🍽️ ፉላ ፉላ ካፌ - CRUD አስተዳዳሪ ፓነል ተጀምሯል!');
console.log('📋 CRUD Operations: Create, Read, Update, Delete');
console.log('🔄 Press ESC to cancel edit or close modal');