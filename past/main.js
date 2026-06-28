// client/app.js
import { db } from "../firebase-config.js";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

let menuItems = [];
let currentIndex = 0;
const SLIDE_DURATION = 6500; // 6.5 ሰከንድ ለእያንዳንዱ ስላይድ
let progressInterval;
let slideInterval;

// የአኒሜሽን ስታይሎች ዝርዝር
const animationStyles = ["style-slide", "style-scroll", "style-split"];
let currentStyleIndex = 0;

const slideDetails = document.getElementById("slideDetails");
const slideName = document.getElementById("slideName");
const slideDescription = document.getElementById("slideDescription");
const slidePrice = document.getElementById("slidePrice");
const slideCategory = document.getElementById("slideCategory");
const slideImage = document.getElementById("slideImage");
const progressBar = document.getElementById("progressBar");
const offlineIndicator = document.getElementById("offlineIndicator");

function generateMenuQR() {
    const currentURL = window.location.href;
    document.getElementById("qrcode").innerHTML = ""; // ማጽጃ
    new QRCode(document.getElementById("qrcode"), {
        text: currentURL,
        width: 130,
        height: 130,
        colorDark : "#000000",
        colorLight : "#ffffff",
        correctLevel : QRCode.CorrectLevel.H
    });
}

function checkOnline() {
    offlineIndicator.style.display = navigator.onLine ? "none" : "block";
}
window.addEventListener('online', checkOnline);
window.addEventListener('offline', checkOnline);

async function fetchMenu() {
    try {
        checkOnline();
        const q = query(collection(db, "menuItems"), where("isAvailable", "==", true));
        const querySnapshot = await getDocs(q);
        
        menuItems = [];
        querySnapshot.forEach((doc) => {
            menuItems.push(doc.data());
        });

        if (menuItems.length > 0) {
            displaySlide();
            startSliders();
        } else {
            slideName.innerText = "ምንም ምግብ የለም!";
        }
    } catch (error) {
        console.error("Error fetching documents: ", error);
    }
}

function displaySlide() {
    const item = menuItems[currentIndex];
    
    // 1. የድሮ አኒሜሽን ክላሶችን ሙሉ በሙሉ ማፅዳት
    slideDetails.className = "slide-details";
    slideImage.classList.remove("img-animate");
    
    // የ DOM ሪፍሎው (Reflow) ቀስቅሶ አኒሜሽኑን እንደ አዲስ ለመጀመር
    slideDetails.offsetHeight; 
    slideImage.offsetHeight;

    // 2. በየዙሩ አኒሜሽኑን መቀያየር (Slide -> Scroll -> Split)
    const selectedAnimation = animationStyles[currentStyleIndex];
    slideDetails.classList.add(selectedAnimation);
    slideImage.classList.add("img-animate"); // የፎቶ ሲኒማቲክ ማሳደጊያ

    // ቀጣዩ ስታይል እንዲዘጋጅ ማሳደግ
    currentStyleIndex = (currentStyleIndex + 1) % animationStyles.length;

    // 3. ዳታ መተካት
    slideName.innerText = item.name;
    slideDescription.innerText = item.description || "በአል-ሰላም ምርጥ ጥራት የተዘጋጀ ምርጥ ምግብ";
    slidePrice.innerText = parseFloat(item.price).toFixed(2);
    slideCategory.innerText = item.category;
    slideImage.src = item.imageUrl || "https://via.placeholder.com/800x600?text=Al-Selam";

    resetProgressBar();
}

function resetProgressBar() {
    clearInterval(progressInterval);
    let start = Date.now();
    
    progressInterval = setInterval(() => {
        let timePassed = Date.now() - start;
        let percentage = (timePassed / SLIDE_DURATION) * 100;
        
        if (percentage >= 100) {
            progressBar.style.width = "100%";
            clearInterval(progressInterval);
        } else {
            progressBar.style.width = percentage + "%";
        }
    }, 30);
}

function startSliders() {
    clearInterval(slideInterval);
    slideInterval = setInterval(() => {
        if (menuItems.length > 1) {
            currentIndex = (currentIndex + 1) % menuItems.length;
            displaySlide();
        }
    }, SLIDE_DURATION);
}

// ማስነሳት
fetchMenu();
generateMenuQR();