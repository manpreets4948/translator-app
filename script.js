/*==================================================
        SCRIPT.JS
        PART 1
==================================================*/

document.addEventListener("DOMContentLoaded", () => {

/*==========================================
DOM ELEMENTS
==========================================*/

const translateBtn=document.getElementById("translate");
const copyBtn=document.getElementById("copy");
const clearBtn=document.getElementById("clear");
const pasteBtn=document.getElementById("paste");
const swapBtn=document.getElementById("swapLanguages");
const downloadBtn=document.getElementById("download");

const sourceLanguage=document.getElementById("sourceLanguage");
const targetLanguage=document.getElementById("targetLanguage");

const searchSource=document.getElementById("searchSourceLanguage");
const searchTarget=document.getElementById("searchTargetLanguage");

const inputText=document.getElementById("text");
const outputText=document.getElementById("translatedText");

const charCounter=document.getElementById("charCounter");
const wordCounter=document.getElementById("wordCounter");

const darkMode=document.getElementById("darkMode");
const menuButton=document.getElementById("menuButton");
const mobileMenu=document.querySelector(".mobileMenu");

const toast=document.getElementById("toast");
const toastMessage=document.getElementById("toastMessage");

const backToTop=document.getElementById("backToTop");
const progressBar=document.getElementById("progressBar");

/*==========================================
LANGUAGES
==========================================*/

const languages={

auto:"Detect Language",

af:"Afrikaans",
ar:"Arabic",
bg:"Bulgarian",
bn:"Bengali",
ca:"Catalan",
cs:"Czech",
da:"Danish",
de:"German",
el:"Greek",
en:"English",
es:"Spanish",
et:"Estonian",
fa:"Persian",
fi:"Finnish",
fr:"French",
gu:"Gujarati",
he:"Hebrew",
hi:"Hindi",
hr:"Croatian",
hu:"Hungarian",
id:"Indonesian",
it:"Italian",
ja:"Japanese",
kn:"Kannada",
ko:"Korean",
lt:"Lithuanian",
lv:"Latvian",
ml:"Malayalam",
mr:"Marathi",
ms:"Malay",
nl:"Dutch",
no:"Norwegian",
pa:"Punjabi",
pl:"Polish",
pt:"Portuguese",
ro:"Romanian",
ru:"Russian",
sk:"Slovak",
sl:"Slovenian",
sv:"Swedish",
sw:"Swahili",
ta:"Tamil",
te:"Telugu",
th:"Thai",
tr:"Turkish",
uk:"Ukrainian",
ur:"Urdu",
vi:"Vietnamese",
zh:"Chinese"

};

/*==========================================
POPULATE LANGUAGES
==========================================*/

function populateLanguages(){

sourceLanguage.innerHTML="";
targetLanguage.innerHTML="";

for(const code in languages){

sourceLanguage.innerHTML+=`
<option value="${code}">
${languages[code]}
</option>`;

if(code!=="auto"){

targetLanguage.innerHTML+=`
<option value="${code}">
${languages[code]}
</option>`;

}

}

sourceLanguage.value="auto";

targetLanguage.value="hi";

}

populateLanguages();

/*==========================================
SEARCH LANGUAGE
==========================================*/

function filterLanguages(input,select){

const keyword=input.value.toLowerCase();

Array.from(select.options).forEach(option=>{

const visible=option.text.toLowerCase().includes(keyword);

option.hidden=!visible;

});

}

searchSource.addEventListener("input",()=>{

filterLanguages(searchSource,sourceLanguage);

});

searchTarget.addEventListener("input",()=>{

filterLanguages(searchTarget,targetLanguage);

});

/*==========================================
CHARACTER COUNTER
==========================================*/

function updateCounter(){

const text=inputText.value;

charCounter.textContent=`${text.length} Characters`;

const words=text.trim().length===0?0:text.trim().split(/\s+/).length;

wordCounter.textContent=`${words} Words`;

}

inputText.addEventListener("input",updateCounter);

/*==========================================
DARK MODE
==========================================*/

darkMode.addEventListener("click",()=>{

document.body.classList.toggle("dark");

const mode=document.body.classList.contains("dark")?"dark":"light";

localStorage.setItem("theme",mode);

});

if(localStorage.getItem("theme")==="dark"){

document.body.classList.add("dark");

}

/*==========================================
MOBILE MENU
==========================================*/

menuButton.addEventListener("click",()=>{

mobileMenu.classList.toggle("show");

});

/*==========================================
BACK TO TOP
==========================================*/

backToTop.addEventListener("click",()=>{

window.scrollTo({

top:0,

behavior:"smooth"

});

});

/*==========================================
SCROLL PROGRESS
==========================================*/

window.addEventListener("scroll",()=>{

const scrollTop=document.documentElement.scrollTop;

const scrollHeight=document.documentElement.scrollHeight-document.documentElement.clientHeight;

const progress=(scrollTop/scrollHeight)*100;

progressBar.style.width=progress+"%";

});

/*==========================================
TOAST MESSAGE
==========================================*/

function showToast(message){

toastMessage.textContent=message;

toast.classList.add("show");

setTimeout(()=>{

toast.classList.remove("show");

},3000);

}

/*==========================================
PART 2 STARTS HERE
==========================================*/

});/*==========================================
REAL TRANSLATION
==========================================*/

const loadingOverlay=document.getElementById("loadingOverlay");

const apiStatus=document.getElementById("apiStatus");

/*==========================================
SHOW LOADER
==========================================*/

function showLoader(){

    if(loadingOverlay){

        loadingOverlay.classList.add("active");

    }

}

/*==========================================
HIDE LOADER
==========================================*/

function hideLoader(){

    if(loadingOverlay){

        loadingOverlay.classList.remove("active");

    }

}

/*==========================================
PRIMARY API
==========================================*/

async function translateWithLibre(text,source,target){

    const response=await fetch(

        "https://translate.argosopentech.com/translate",

        {

            method:"POST",

            headers:{

                "Content-Type":"application/json"

            },

            body:JSON.stringify({

                q:text,

                source:source,

                target:target,

                format:"text"

            })

        }

    );

    if(!response.ok){

        throw new Error("LibreTranslate Failed");

    }

    return await response.json();

}

/*==========================================
BACKUP API
==========================================*/

async function translateWithMyMemory(text,source,target){

    const response=await fetch(

`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`

    );

    if(!response.ok){

        throw new Error("Backup API Failed");

    }

    return await response.json();

}

/*==========================================
TRANSLATE FUNCTION
==========================================*/

async function translateText(){

    const text=inputText.value.trim();

    const source=sourceLanguage.value;

    const target=targetLanguage.value;

    if(text===""){

        showToast("Please enter text.");

        return;

    }

    showLoader();

    outputText.innerHTML="Translating...";

    try{

        let translated;

        try{

            const result=await translateWithLibre(

                text,

                source==="auto"?"auto":source,

                target

            );

            translated=result.translatedText;

            apiStatus.textContent="LibreTranslate Connected";

        }

        catch{

            const backup=await translateWithMyMemory(

                text,

                source==="auto"?"en":source,

                target

            );

            translated=backup.responseData.translatedText;

            apiStatus.textContent="Backup API Connected";

        }

        outputText.textContent=translated;

        showToast("Translation Completed");

    }

    catch(error){

        console.error(error);

        outputText.textContent="Translation failed.";

        apiStatus.textContent="API Offline";

        showToast("Unable to translate.");

    }

    finally{

        hideLoader();

    }

}

/*==========================================
TRANSLATE BUTTON
==========================================*/

translateBtn.addEventListener(

    "click",

    translateText

);

/*==========================================
CTRL + ENTER
==========================================*/

document.addEventListener(

    "keydown",

    event=>{

        if(

            event.ctrlKey &&

            event.key==="Enter"

        ){

            translateText();

        }

    }

);

/*==========================================
AUTO API CHECK
==========================================*/

window.addEventListener(

    "load",

    ()=>{

        apiStatus.textContent="Checking...";

        setTimeout(()=>{

            apiStatus.textContent="Ready";

        },1000);

    }

);

/*==========================================
PART 3 STARTS HERE
==========================================*//*==========================================
COPY TRANSLATION
==========================================*/

copyBtn.addEventListener("click", async () => {

    const text = outputText.textContent.trim();

    if (text === "") {

        showToast("Nothing to copy.");

        return;

    }

    try {

        await navigator.clipboard.writeText(text);

        showToast("Copied Successfully");

    }

    catch {

        showToast("Copy Failed");

    }

});

/*==========================================
PASTE TEXT
==========================================*/

pasteBtn.addEventListener("click", async () => {

    try {

        const text = await navigator.clipboard.readText();

        inputText.value = text;

        updateCounter();

        showToast("Text Pasted");

    }

    catch {

        showToast("Paste Not Allowed");

    }

});

/*==========================================
CLEAR TEXT
==========================================*/

clearBtn.addEventListener("click", () => {

    inputText.value = "";

    outputText.textContent = "";

    updateCounter();

    showToast("Text Cleared");

});

/*==========================================
SWAP LANGUAGES
==========================================*/

swapBtn.addEventListener("click", () => {

    if (sourceLanguage.value === "auto") {

        showToast("Auto Detect can't be swapped");

        return;

    }

    const tempLanguage = sourceLanguage.value;

    sourceLanguage.value = targetLanguage.value;

    targetLanguage.value = tempLanguage;

    const tempText = inputText.value;

    inputText.value = outputText.textContent;

    outputText.textContent = tempText;

    updateCounter();

    showToast("Languages Swapped");

});

/*==========================================
DOWNLOAD TRANSLATION
==========================================*/

downloadBtn.addEventListener("click", () => {

    const text = outputText.textContent.trim();

    if (text === "") {

        showToast("Nothing to Download");

        return;

    }

    const blob = new Blob(

        [text],

        {

            type: "text/plain"

        }

    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "translation.txt";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    showToast("Download Started");

});

/*==========================================
TRANSLATION HISTORY
==========================================*/

let history = JSON.parse(

    localStorage.getItem("history")

) || [];

function saveHistory(original, translated) {

    history.unshift({

        original,

        translated,

        date: new Date().toLocaleString()

    });

    if (history.length > 20) {

        history.pop();

    }

    localStorage.setItem(

        "history",

        JSON.stringify(history)

    );

}

function renderHistory() {

    const container = document.getElementById("historyContainer");

    if (!container) return;

    container.innerHTML = "";

    if (history.length === 0) {

        container.innerHTML =

        "<div class='history-empty'><p>No History</p></div>";

        return;

    }

    history.forEach(item => {

        const card = document.createElement("div");

        card.className = "history-card";

        card.innerHTML = `

        <h4>${item.original}</h4>

        <p>${item.translated}</p>

        <small>${item.date}</small>

        `;

        container.appendChild(card);

    });

}

renderHistory();

/*==========================================
SAVE AFTER TRANSLATION
==========================================*/

const oldTranslate = translateText;

translateText = async function () {

    await oldTranslate();

    if (

        outputText.textContent !== "" &&

        outputText.textContent !== "Translation failed."

    ) {

        saveHistory(

            inputText.value,

            outputText.textContent

        );

        renderHistory();

    }

};

/*==========================================
FAVORITES
==========================================*/

let favorites = JSON.parse(

    localStorage.getItem("favorites")

) || [];

function addFavorite(original, translated) {

    favorites.unshift({

        original,

        translated

    });

    localStorage.setItem(

        "favorites",

        JSON.stringify(favorites)

    );

}

/*==========================================
CTRL + D

SAVE FAVORITE
==========================================*/

document.addEventListener(

    "keydown",

    e => {

        if (

            e.ctrlKey &&

            e.key.toLowerCase() === "d"

        ) {

            e.preventDefault();

            if (outputText.textContent.trim() !== "") {

                addFavorite(

                    inputText.value,

                    outputText.textContent

                );

                showToast(

                    "Saved to Favorites"

                );

            }

        }

    }

);

/*==========================================
PART 4 STARTS HERE
==========================================*//*==========================================
        SCRIPT.JS
        PART 4
==========================================*/

/*==========================================
SPEECH TO TEXT
==========================================*/

const voiceInput=document.getElementById("voiceInput");

if(voiceInput){

const SpeechRecognition=

window.SpeechRecognition||

window.webkitSpeechRecognition;

if(SpeechRecognition){

const recognition=new SpeechRecognition();

recognition.lang="en-US";

recognition.interimResults=false;

recognition.continuous=false;

voiceInput.addEventListener("click",()=>{

recognition.start();

showToast("Listening...");

});

recognition.onresult=(event)=>{

inputText.value=

event.results[0][0].transcript;

updateCounter();

showToast("Voice Captured");

};

recognition.onerror=()=>{

showToast("Speech Recognition Error");

};

}else{

voiceInput.style.display="none";

}

}

/*==========================================
TEXT TO SPEECH
==========================================*/

const speakButton=document.getElementById("speak");

if(speakButton){

speakButton.addEventListener("click",()=>{

const text=outputText.textContent.trim();

if(text===""){

showToast("Nothing to Speak");

return;

}

const speech=new SpeechSynthesisUtterance(text);

speech.lang=targetLanguage.value;

speech.rate=1;

speech.pitch=1;

speech.volume=1;

window.speechSynthesis.cancel();

window.speechSynthesis.speak(speech);

});

}

/*==========================================
FAQ
==========================================*/

const faqItems=

document.querySelectorAll(".faq-item");

faqItems.forEach(item=>{

const button=

item.querySelector(".faq-question");

button.addEventListener("click",()=>{

faqItems.forEach(card=>{

if(card!==item){

card.classList.remove("active");

}

});

item.classList.toggle("active");

});

});

/*==========================================
CONTACT FORM
==========================================*/

const contactForm=

document.getElementById("contactForm");

if(contactForm){

contactForm.addEventListener(

"submit",

e=>{

e.preventDefault();

showToast(

"Message Sent Successfully"

);

contactForm.reset();

}

);

}

/*==========================================
NEWSLETTER
==========================================*/

const newsletter=

document.querySelector(".newsletter-form");

if(newsletter){

newsletter.addEventListener(

"submit",

e=>{

e.preventDefault();

const email=

newsletter.querySelector("input").value;

const pattern=

/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if(!pattern.test(email)){

showToast("Invalid Email");

return;

}

showToast("Subscribed");

newsletter.reset();

}

);

}

/*==========================================
SMOOTH NAVIGATION
==========================================*/

const navLinks=

document.querySelectorAll(

'.navbar a,.mobileMenu a'

);

navLinks.forEach(link=>{

link.addEventListener("click",e=>{

e.preventDefault();

const id=

link.getAttribute("href");

const target=

document.querySelector(id);

if(target){

target.scrollIntoView({

behavior:"smooth"

});

}

mobileMenu.classList.remove("show");

});

});

/*==========================================
ACTIVE MENU
==========================================*/

const sections=

document.querySelectorAll("section");

window.addEventListener("scroll",()=>{

let current="";

sections.forEach(section=>{

const top=

section.offsetTop-150;

const height=

section.clientHeight;

if(pageYOffset>=top){

current=section.getAttribute("id");

}

});

navLinks.forEach(link=>{

link.classList.remove("active");

if(

link.getAttribute("href")==="#"+current

){

link.classList.add("active");

}

});

});

/*==========================================
SHOW ONLY ACTIVE SECTION
==========================================*/

function showSection(id){

sections.forEach(section=>{

section.style.display="none";

});

const current=

document.querySelector(id);

if(current){

current.style.display="block";

current.classList.add("fade");

}

}

navLinks.forEach(link=>{

link.addEventListener("click",e=>{

e.preventDefault();

const id=

link.getAttribute("href");

showSection(id);

});

});

showSection("#home");

/*==========================================
PART 5 STARTS HERE
==========================================*/
script.js        // App initialization
translator.js    // Translation logic
speech.js        // Speech recognition & speech synthesis
storage.js       // History & favorites
ui.js            // Toasts, modals, navigation
api.js           // Translation APIs & fallback
languages.js     // Language database
utils.js         // Helper functions
window.addEventListener("load", () => {
    const loader = document.getElementById("loadingOverlay");
    if (loader) {
        loader.style.display = "none";
    }
});