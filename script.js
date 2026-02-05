const courseList = document.getElementById('course-list');
const addBtn = document.getElementById('add-course-btn');
const avgDisplay = document.getElementById('average-score');
const totalCreditsDisplay = document.getElementById('total-credits-display');

// Uygulama başladığında verileri yükle
document.addEventListener('DOMContentLoaded', loadFromLocalStorage);

addBtn.addEventListener('click', () => {
    addCourseCard();
    saveToLocalStorage(); // Yeni kart eklendiğinde boş haliyle kaydet
});

function addCourseCard(data = {}) {
    const card = document.createElement('div');
    card.className = 'course-card';
    
    // Varsayılan değerler veya kayıtlı veriler
    const name = data.name || '';
    const akts = data.akts || '';
    const vNote = data.vNote || '';
    const vPerc = data.vPerc || 40;
    const oNote = data.oNote || '';
    const oPerc = data.oPerc || 0;
    const fNote = data.fNote || '';
    const fPerc = data.fPerc || 60;

    card.innerHTML = `
        <div class="course-header">
            <input type="text" placeholder="Ders Adı" class="course-name" value="${name}" oninput="saveAndCalc()">
            <button onclick="this.parentElement.parentElement.remove(); saveAndCalc()" class="delete-btn" title="Dersi Sil">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
            </button>
        </div>
        
        <div class="input-group">
            <div class="input-item">
                <label>AKTS</label>
                <div class="input-row">
                    <input type="number" class="akts-input" placeholder="0" value="${akts}" oninput="saveAndCalc()">
                </div>
            </div>
        </div>

        <div class="input-group">
            <div class="input-item">
                <label>Vize / %</label>
                <div class="input-row">
                    <input type="number" class="vize-note" placeholder="Not" value="${vNote}" oninput="saveAndCalc()">
                    <input type="number" class="vize-perc" placeholder="%" value="${vPerc}" oninput="saveAndCalc()">
                </div>
            </div>
            <div class="input-item">
                <label>Ödev / %</label>
                <div class="input-row">
                    <input type="number" class="odev-note" placeholder="Not" value="${oNote}" oninput="saveAndCalc()">
                    <input type="number" class="odev-perc" placeholder="%" value="${oPerc}" oninput="saveAndCalc()">
                </div>
            </div>
            <div class="input-item">
                <label>Final / %</label>
                <div class="input-row">
                    <input type="number" class="final-note" placeholder="Not" value="${fNote}" oninput="saveAndCalc()">
                    <input type="number" class="final-perc" placeholder="%" value="${fPerc}" oninput="saveAndCalc()">
                </div>
            </div>
        </div>
    `;
    courseList.appendChild(card);
    calculateGPA();
}

function saveAndCalc() {
    calculateGPA();
    saveToLocalStorage();
}

function calculateGPA() {
    const cards = document.querySelectorAll('.course-card');
    let totalWeightedScore = 0;
    let totalAKTS = 0;

    cards.forEach(card => {
        const akts = parseFloat(card.querySelector('.akts-input').value) || 0;
        
        const vNote = parseFloat(card.querySelector('.vize-note').value) || 0;
        const vPerc = (parseFloat(card.querySelector('.vize-perc').value) || 0) / 100;
        
        const oNote = parseFloat(card.querySelector('.odev-note').value) || 0;
        const oPerc = (parseFloat(card.querySelector('.odev-perc').value) || 0) / 100;
        
        const fNote = parseFloat(card.querySelector('.final-note').value) || 0;
        const fPerc = (parseFloat(card.querySelector('.final-perc').value) || 0) / 100;

        if (akts > 0) {
            // Dersin 100 üzerinden başarı notu
            const courseResult = (vNote * vPerc) + (oNote * oPerc) + (fNote * fPerc);
            
            // AKTS ağırlıklı puan toplamı
            totalWeightedScore += (courseResult * akts);
            totalAKTS += akts;
        }
    });

    // 100'lük sistemdeki genel ortalama
    const average100 = totalAKTS > 0 ? (totalWeightedScore / totalAKTS) : 0;
    
    // 4'lük sisteme dönüştürme: (Not / 25)
    const gpa4 = (average100 / 25).toFixed(2);
    
    // Ekrana yazdır
    avgDisplay.innerText = gpa4;
    totalCreditsDisplay.innerText = `Toplam AKTS: ${totalAKTS}`;
    
    // Görsel geribildirim (2.00 barajı)
    // 4'lük sistemde 2.00 altı genelde riskli bölgedir.
    avgDisplay.style.background = gpa4 >= 2.00 
        ? "linear-gradient(to right, #4ade80, #22c55e)" 
        : "linear-gradient(to right, #fca5a5, #ef4444)";
    
    // Standart uyumluluk ve metin maskeleme
    avgDisplay.style.webkitBackgroundClip = "text";
    avgDisplay.style.backgroundClip = "text"; 
    avgDisplay.style.color = "transparent";
    avgDisplay.style.display = "inline-block"; // Bazı tarayıcılarda gradient görünümü için gerekli
}

// LOCAL STORAGE İŞLEMLERİ
function saveToLocalStorage() {
    const courses = [];
    document.querySelectorAll('.course-card').forEach(card => {
        courses.push({
            name: card.querySelector('.course-name').value,
            akts: card.querySelector('.akts-input').value,
            vNote: card.querySelector('.vize-note').value,
            vPerc: card.querySelector('.vize-perc').value,
            oNote: card.querySelector('.odev-note').value,
            oPerc: card.querySelector('.odev-perc').value,
            fNote: card.querySelector('.final-note').value,
            fPerc: card.querySelector('.final-perc').value
        });
    });
    localStorage.setItem('gradeTrackerData', JSON.stringify(courses));
}

function loadFromLocalStorage() {
    const savedData = localStorage.getItem('gradeTrackerData');
    if (savedData) {
        const courses = JSON.parse(savedData);
        if (courses.length > 0) {
            courses.forEach(course => addCourseCard(course));
        } else {
            addCourseCard();
        }
    } else {
        addCourseCard();
    }
}