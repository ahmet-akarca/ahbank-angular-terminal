function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    document.getElementById('hours').textContent = hours;
    document.getElementById('minutes').textContent = minutes;
    document.getElementById('seconds').textContent = seconds;
  }

  updateClock();
  setInterval(updateClock, 1000);

    document.getElementById('menu-icon').addEventListener('click', function () {
    var menu = document.getElementById('menu_');
    menu.style.display = (menu.style.display === 'flex') ? 'none' : 'flex';
});


var menuIcon = document.getElementById('menu-icon');
var menu = document.getElementById('menu_');


// Sayfa herhangi bir yerine tıklama olayı ekle
document.addEventListener('click', function(event) {
if (!menu.contains(event.target) && event.target !== menuIcon) {
  menu.style.display = 'none';
}
});



const draggableNote = document.getElementById("draggable-note");
const toggleButton = document.getElementById("toggle-button");

let offsetX, offsetY, isDragging = false;

draggableNote.addEventListener("mousedown", (e) => {
isDragging = true;
offsetX = e.clientX - draggableNote.getBoundingClientRect().left;
offsetY = e.clientY - draggableNote.getBoundingClientRect().top;
draggableNote.style.cursor = "grabbing";
});

document.addEventListener("mousemove", (e) => {
if (!isDragging) return;

const x = e.clientX - offsetX;
const y = e.clientY - offsetY;

draggableNote.style.left = x + "px";
draggableNote.style.top = y + "px";
});

document.addEventListener("mouseup", () => {
isDragging = false;
draggableNote.style.cursor = "grab";
});

toggleButton.addEventListener("mouseenter", () => {
draggableNote.style.zIndex = -1; // Z-index değerini -1 yap (not defterini gizli hale getir)
});

toggleButton.addEventListener("click", () => {
if (draggableNote.style.zIndex === "-1") {
draggableNote.style.zIndex = "1"; // Z-index değerini 1 yap (not defterini açık hale getir)
} else {
draggableNote.style.zIndex = "-1"; // Z-index değerini -1 yap (not defterini gizli hale getir)
}
});

// Sayfanın herhangi bir yerine tıklanıldığında not defterini gizle
document.addEventListener("click", (e) => {
if (draggableNote.contains(e.target) || toggleButton.contains(e.target)) {
return; // Not defterine veya butona tıklanıldıysa kapatma
}
draggableNote.style.zIndex = "-1"; // Sayfanın herhangi bir yerine tıklandığında not defterini gizli hale getir
});

// Diğer kodlar...


// Sayfada notu kaydetmek
const saveNote = (note) => {
localStorage.setItem("savedNote", note);
};

// Sayfada kaydedilmiş notu almak
const getSavedNote = () => {
return localStorage.getItem("savedNote") || "";
};

// Sayfa yüklendiğinde kaydedilmiş notu göstermek
window.onload = () => {
const noteTextarea = document.getElementById("note-textarea");
noteTextarea.value = getSavedNote();
};

// Not defteri içeriği değiştikçe kaydetmek
const noteTextarea = document.getElementById("note-textarea");
noteTextarea.addEventListener("input", (event) => {
saveNote(event.target.value);
});


const draggable = document.getElementById("draggable");
const sepetButtons = document.querySelectorAll(".sepet a"); // Tüm "sepet" bağlantılarını seçmek için .querySelectorAll kullanılıyor

sepetButtons.forEach(button => {
  button.addEventListener("click", () => {
    if (draggable.style.zIndex === "1") {
      draggable.style.zIndex = "-1";
    } else {
      draggable.style.zIndex = "1";
    }
  });
});

document.addEventListener("click", (e) => {
  if (draggable.contains(e.target) || Array.from(sepetButtons).some(button => button.contains(e.target))) {
    return;
  }
  draggable.style.zIndex = "-1";
});

const inputNumber = document.getElementById("tutar");
const spanNumber = document.getElementById("oran");
const resultSpan = document.getElementById("odeme");

inputNumber.addEventListener("input", calculateSum);

function calculateSum() {
  const inputValue = parseInt(inputNumber.value);
  const spanValue = parseInt(spanNumber.textContent);

  const sum = inputValue + spanValue;
  resultSpan.textContent = isNaN(sum) ? "" : sum;
}



function togglePopup(){
  document.getElementById("popup-1").classList.toggle("active");

}


const fullscreenButtons = document.querySelectorAll('.fullscreen_icon');

fullscreenButtons.forEach(button => {
    button.addEventListener('click', () => {
        const element = document.documentElement;

        if (element.requestFullscreen) {
            element.requestFullscreen();
        } else if (element.mozRequestFullScreen) {
            element.mozRequestFullScreen();
        } else if (element.webkitRequestFullscreen) {
            element.webkitRequestFullscreen();
        } else if (element.msRequestFullscreen) {
            element.msRequestFullscreen();
        }
    });
});

function togglePopup2(){
  document.getElementById("popup-2").classList.toggle("active");

}

function togglePopup3(){
  document.getElementById("popup-3").classList.toggle("active");

}

function togglePopup4(){
  document.getElementById("popup-4").classList.toggle("active");

}

 
// Belirli bir aralıktaki gosterge elemanlarına font-size uygula
function setFontSizes(startIndex, endIndex, fontSize) {
  for (let i = startIndex; i <= endIndex; i++) {
    const gostergeElement = document.querySelector(`.gosterge${i}`);
    if (gostergeElement) {
      gostergeElement.style.fontSize = fontSize;
    }
  }
}

// Örneğin 4 ile 15 arasındaki gosterge elemanlarına 20px font boyutu atama
setFontSizes(1, 25, '20px');


 