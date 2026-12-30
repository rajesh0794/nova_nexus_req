import { db } from "./backend/firebaseconfig.js";
import { ENV } from "./env.js";

import {
    doc,
    getDoc,
    setDoc,
    collection,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
    sanitizeStr,
    sanitizeUrl,
    sanitizeEmail,
    sanitizePhone,
    sanitizeArray,
    sanitizeObject,
    generateCsrfToken,
    validateCsrfToken,
    checkRateLimit
} from "./sanitize.js";

// /* =========================================================
//    SECURITY — disable to turn off, enable to turn on
// ========================================================= */

// /* DISABLE RIGHT CLICK */
// document.addEventListener("contextmenu", (e) => e.preventDefault());

// /* DISABLE SHORTCUTS */
// document.addEventListener("keydown", (e) => {
//     if(e.key === "F12") e.preventDefault();
//     if(e.ctrlKey && e.shiftKey && e.key === "I") e.preventDefault();
//     if(e.ctrlKey && e.shiftKey && e.key === "J") e.preventDefault();
//     if(e.ctrlKey && e.shiftKey && e.key === "C") e.preventDefault();
//     if(e.ctrlKey && e.key === "u") e.preventDefault();
// });

// /* DISABLE TEXT SELECT */
// document.addEventListener("selectstart", (e) => e.preventDefault());

// /* DISABLE IMAGE DRAG */
// document.addEventListener("dragstart", (e) => e.preventDefault());

/* DEVTOOLS DETECTION */
// setInterval(() => {
//     const devtoolsOpen =
//         window.outerWidth - window.innerWidth > 160 ||
//         window.outerHeight - window.innerHeight > 160;
//     if(devtoolsOpen){
//         document.body.innerHTML = `
//         <div style="
//             width:100%;
//             height:100vh;
//             background:#000;
//             display:flex;
//             flex-direction:column;
//             align-items:center;
//             justify-content:center;
//             color:#ff2e2e;
//             font-family:sans-serif;
//             text-align:center;
//         ">
//             <h1 style="font-size:70px;margin-bottom:20px;">⚠ ACCESS BLOCKED</h1>
//             <p style="font-size:22px;color:#f2f2f2;">
//                 Developer tools detected. Please close inspect window.
//             </p>
//         </div>`;
//     }
// }, 1000);
const warningPopup = document.getElementById("warningPopup");
const warningBtn = document.getElementById("warningBtn");

if(warningBtn && warningPopup){

    warningBtn.addEventListener("click", ()=>{

        warningPopup.style.transition = "opacity 0.15s ease";
        warningPopup.style.opacity = "0";
        warningPopup.style.pointerEvents = "none";

        setTimeout(()=>{
            warningPopup.style.display = "none";
        }, 150);

    });
}
const menuToggle =
document.getElementById(
    "menuToggle"
);
const navLinks =
document.querySelector(
    ".nav-links"
);
if(menuToggle && navLinks){
    menuToggle.addEventListener(
        "click",
        ()=>{
            navLinks.classList.toggle("active");
        }
    );
    navLinks.querySelectorAll("a").forEach(link=>{

        link.addEventListener("click", ()=>{

            navLinks.classList.remove("active");

        });

    });
    document.addEventListener("click", (e)=>{

        if(
            !navLinks.contains(e.target) &&
            !menuToggle.contains(e.target)
        ){
            navLinks.classList.remove("active");
        }

    });

}
const formMenuToggle =
document.getElementById(
    "formMenuToggle"
);

const formNavLinks =
document.querySelector(
    ".form-nav-links"
);

if(formMenuToggle && formNavLinks){

    formMenuToggle.addEventListener(
        "click",
        ()=>{

            formNavLinks.classList.toggle(
                "active"
            );

        }
    );
}
const strips =
document.querySelectorAll(
    ".warning-strip"
);
strips.forEach(strip=>{

    strip.addEventListener(
        "mouseenter",
        ()=>{

            strip.querySelector(
                ".warning-track"
            ).style.animationPlayState =
            "paused";

        }
    );
    strip.addEventListener(
        "mouseleave",
        ()=>{

            strip.querySelector(
                ".warning-track"
            ).style.animationPlayState =
            "running";

        }
    );

});

const eventSelect = document.getElementById("eventSelect");
const eventNotice = document.getElementById("eventNotice");
const webfixSection = document.getElementById("webfixSection");
const mindrushSection = document.getElementById("mindrushSection");
const eventSectionTitle = document.getElementById("eventSectionTitle");
const eventSectionDescription = document.getElementById("eventSectionDescription");
const nova24sprintSection = document.getElementById("nova24sprintSection");

const toggleSectionInputs = (element, enabled) => {
    if (!element) return;
    element.querySelectorAll("input, select, textarea, button").forEach(el => {
        el.disabled = !enabled;
    });
};

const setVisible = (element, visible) => {
    if (!element) return;
    if (visible) {
        element.classList.remove("hidden");
    } else {
        element.classList.add("hidden");
    }
    toggleSectionInputs(element, visible);
};

const updateEventSections = () => {
    if (!eventSelect) return;

    const selectedEvent = eventSelect.value;
    const showNova = selectedEvent === "nova";
    const showWebfix = selectedEvent === "webfix";
    const showMindrush = selectedEvent === "mindrush";

    setVisible(nova24sprintSection, showNova);
    setVisible(webfixSection, showWebfix);
    setVisible(mindrushSection, showMindrush);
    setVisible(eventNotice, false);

    if (eventSectionTitle && eventSectionDescription && showWebfix) {
        eventSectionTitle.textContent = "SECTION 1 · PARTICIPANT IDENTITY";
        eventSectionDescription.textContent = "Register as a solo participant or team for the Broken Web Fix Challenge.";
    }
};

if (eventSelect) {
    eventSelect.addEventListener("change", updateEventSections);
    updateEventSections();
}

const timelineCards =
document.querySelectorAll(
    ".timeline-card"
);

timelineCards.forEach(card=>{

    card.addEventListener(
        "mouseenter",
        ()=>{ card.style.transform = "translateY(-4px)"; }
    );

    card.addEventListener(
        "mouseleave",
        ()=>{ card.style.transform = "translateY(0px)"; }
    );

});

const prizeCards =
document.querySelectorAll(
    ".prize-card"
);

prizeCards.forEach(card=>{

    card.addEventListener(
        "mouseenter",
        ()=>{ card.style.boxShadow = "8px 8px 0px #111"; }
    );

    card.addEventListener(
        "mouseleave",
        ()=>{ card.style.boxShadow = "6px 6px 0px #222"; }
    );

});

const mentorCards =
document.querySelectorAll(
    ".mentor-card"
);

mentorCards.forEach(card=>{

    card.addEventListener(
        "mouseenter",
        ()=>{ card.style.boxShadow = "8px 8px 0px #111"; }
    );

    card.addEventListener(
        "mouseleave",
        ()=>{ card.style.boxShadow = "5px 5px 0px #222"; }
    );

});

const locationCards =
document.querySelectorAll(
    ".location-card"
);

locationCards.forEach(card=>{

    card.addEventListener(
        "mouseenter",
        ()=>{ card.style.boxShadow = "8px 8px 0px #111"; }
    );

    card.addEventListener(
        "mouseleave",
        ()=>{ card.style.boxShadow = "5px 5px 0px #222"; }
    );

});

const directionBtn =
document.querySelector(
    ".direction-btn"
);

if(directionBtn){

    directionBtn.addEventListener(
        "mouseenter",
        ()=>{ directionBtn.style.boxShadow = "8px 8px 0px #111"; }
    );

    directionBtn.addEventListener(
        "mouseleave",
        ()=>{ directionBtn.style.boxShadow = "5px 5px 0px #222"; }
    );
}

const faqItems =
document.querySelectorAll(
    ".faq-item"
);

faqItems.forEach(item=>{
    const question =
    item.querySelector(".faq-question");
    const toggle =
    item.querySelector(".faq-toggle");
    question.addEventListener(
        "click",
        ()=>{

            const isActive =
            item.classList.contains("active");

            faqItems.forEach(faq=>{

                faq.classList.remove("active");

                faq.querySelector(
                    ".faq-toggle"
                ).innerHTML = "+";

            });

            if(!isActive){

                item.classList.add("active");

                toggle.innerHTML = "×";
            }

        }
    );

});

const socialBoxes =
document.querySelectorAll(
    ".social-box"
);

socialBoxes.forEach(box=>{

    box.addEventListener(
        "mouseenter",
        ()=>{ box.style.transform = "translateY(-4px) scale(1.05)"; }
    );

    box.addEventListener(
        "mouseleave",
        ()=>{ box.style.transform = "translateY(0px) scale(1)"; }
    );

});

const footerLinks =
document.querySelectorAll(
    ".footer-column a"
);

const notificationToast =
document.getElementById(
    "notificationToast"
);

footerLinks.forEach(link=>{

    link.addEventListener(
        "mouseenter",
        ()=>{ link.style.transform = "translateX(5px)"; }
    );

    link.addEventListener(
        "mouseleave",
        ()=>{ link.style.transform = "translateX(0px)"; }
    );

    link.addEventListener(
        "click",
        (e)=>{

            e.preventDefault();

            if(notificationToast){

                notificationToast.classList.add("show");

                setTimeout(()=>{

                    notificationToast.classList.remove("show");

                }, 3000);

            }

        }
    );

});

const deployForm =
document.getElementById(
    "deployfest-form"
);
async function generateApplicationId(eventKey){
    const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let idExists = true;

    let result = "";

    while(idExists){

        let randomPart = "";

        for(let i = 0; i < 10; i++){

            randomPart += chars.charAt(
                Math.floor(
                    Math.random() * chars.length
                )
            );

        }


        result = `NX-${randomPart}`;

        const docRef = doc(
            db,
            "events",
            eventKey,
            "registrations",
            result
        );

        const docSnap =
        await getDoc(docRef);

        idExists = docSnap.exists();

    }

    return result;

}

function getCheckedValues(name){
    return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(i=> sanitizeStr(i.value, 200));
}

function getFirstCheckedValue(name){
    const val = document.querySelector(`input[name="${name}"]:checked`)?.value || "";
    return sanitizeStr(val, 200);
}

function getFieldValue(id){
    const el = document.getElementById(id);
    if (!el) return "";
    const val = el.value || "";
    // apply type-specific sanitizer
    if (el.type === "email")  return sanitizeEmail(val);
    if (el.type === "url")    return sanitizeUrl(val);
    if (el.type === "tel")    return sanitizePhone(val);
    return sanitizeStr(val);
}

if(deployForm){
    function markError(el){
     
        const group = el.closest(".input-group") || el.closest(".checkbox-item");
        el.classList.add("field-error");
        if(group && group.classList.contains("input-group")){
         
            group.querySelector(".field-error-msg")?.remove();
            const msg = document.createElement("span");
            msg.className = "field-error-msg";
            msg.textContent = "This field is required";
            group.appendChild(msg);
        }
        if(group && group.classList.contains("checkbox-item")){
            group.classList.add("field-error");
        }

        setTimeout(()=>{
            el.classList.remove("field-error");
            if(group) group.classList.remove("field-error");
            group?.querySelector(".field-error-msg")?.remove();
        }, 3000);
    }

    function validateForm(){
        const active = deployForm;
        let firstInvalid = null;
        let valid = true;

        active.querySelectorAll("input:not([type=radio]):not([type=checkbox]), textarea, select").forEach(el=>{
            if(el.disabled || el.closest(".hidden")) return;
            if(!el.checkValidity()){
                markError(el);
                if(!firstInvalid) firstInvalid = el;
                valid = false;
            }
        });

        // radio groups — check at least one selected per name
        const radioNames = new Set();
        active.querySelectorAll("input[type=radio][required]").forEach(r=>{
            if(!r.disabled && !r.closest(".hidden")) radioNames.add(r.name);
        });
        radioNames.forEach(name=>{
            const checked = active.querySelector(`input[type=radio][name="${name}"]:checked`);
            if(!checked){
                const all = active.querySelectorAll(`input[type=radio][name="${name}"]`);
                all.forEach(r=>{
                    const item = r.closest(".checkbox-item");
                    if(item){
                        item.classList.add("field-error");
                        setTimeout(()=> item.classList.remove("field-error"), 3000);
                    }
                });
                if(!firstInvalid) firstInvalid = all[0];
                valid = false;
            }
        });
        active.querySelectorAll("input[type=checkbox][required]").forEach(cb=>{
            if(cb.disabled || cb.closest(".hidden")) return;
            if(!cb.checked){
                const item = cb.closest(".checkbox-item");
                if(item){
                    item.classList.add("field-error");
                    setTimeout(()=> item.classList.remove("field-error"), 3000);
                }
                if(!firstInvalid) firstInvalid = cb;
                valid = false;
            }
        });

        if(firstInvalid){
            firstInvalid.scrollIntoView({ behavior:"smooth", block:"center" });
        }

        return valid;
    }

    deployForm.addEventListener(
        "submit",
        async function(e){

            e.preventDefault();

            if(!validateForm()) return;

            // CSRF VALIDATION
            const submittedToken = document.getElementById("csrfToken")?.value || "";
            if (!validateCsrfToken(submittedToken)) {
                alert("Security check failed. Please refresh the page and try again.");
                return;
            }

            // RATE LIMIT — max 3 submits per 60 seconds
            if (!checkRateLimit("form_submit", 3, 60000)) {
                alert("Too many submissions. Please wait a moment before trying again.");
                return;
            }
            const submitBtn =
                deployForm.querySelector("button[type=\"submit\"]:not([disabled])") ||
                deployForm.querySelector(".submit-btn");

            try{

                if(submitBtn){
                    submitBtn.disabled = true;
                    submitBtn.innerText =
                    "Submitting...";
                }

                const selectedEvent = eventSelect?.value || "nova";
                const eventKey = selectedEvent === "webfix"
                    ? "webFix2027"
                    : selectedEvent === "mindrush"
                        ? "mindRush2027"
                        : "hackSprint2027";
                const applicationId =
                await generateApplicationId(eventKey);

                let data;

                if (selectedEvent === "webfix") {
                    data = {
                        applicationId,
                        event: eventKey,
                        status: {
                            registration: "pending",
                            shortlist: "pending"
                        },
                        submittedAt: serverTimestamp(),
                        participant: {
                            participationType: getFirstCheckedValue("participationType"),
                            teamSize: getFirstCheckedValue("teamSize"),
                            teamName: getFieldValue("participantName")
                        },
                        leader: {
                            fullName: getFieldValue("leaderNameBroken"),
                            email: getFieldValue("leaderEmailBroken"),
                            phone: getFieldValue("leaderPhoneBroken"),
                            organization: getFieldValue("leaderCollegeBroken"),
                            location: getFieldValue("leaderCityBroken"),
                            github: getFieldValue("leaderGithubBroken"),
                            portfolio: getFieldValue("leaderLinkedinBroken")
                        },
                        members: [
                            {
                                name: getFieldValue("member2NameBroken"),
                                email: getFieldValue("member2EmailBroken")
                            },
                            {
                                name: getFieldValue("member3NameBroken"),
                                email: getFieldValue("member3EmailBroken")
                            }
                        ].filter(member => member.name !== ""),
                        technicalReadiness: {
                            primarySkills: getCheckedValues("primarySkillSet"),
                            developmentEnvironment: getCheckedValues("preferredEnvironment"),
                            experience: getCheckedValues("previousExperience"),
                            debuggingConfidence: getFirstCheckedValue("debuggingConfidence")
                        },
                        participation: {
                            mode: getFirstCheckedValue("participationMode"),
                            availability: !!document.getElementById("availability")?.checked
                        },
                        finalConfirmation: {
                            agreeRules: !!document.getElementById("agreeRules")?.checked,
                            understandShortlisting: !!document.getElementById("understandSelection")?.checked
                        },
                        meta: {
                            source: "website",
                            version: "1.0"
                        }
                    };
                } else if (selectedEvent === "mindrush") {
                    data = {
                        applicationId,
                        event: eventKey,
                        eventName: "MindRush Quiz Challenge",
                        status: {
                            registration: "pending",
                            shortlist: "pending"
                        },
                        submittedAt: serverTimestamp(),
                        participant: {
                            participationType: getFirstCheckedValue("mindrushParticipationType"),
                            teamSize: getFirstCheckedValue("mindrushTeamSize"),
                            teamName: getFieldValue("mindrushTeamName")
                        },
                        leader: {
                            fullName: getFieldValue("mindrushLeaderName"),
                            email: getFieldValue("mindrushLeaderEmail"),
                            phone: getFieldValue("mindrushLeaderPhone"),
                            organization: getFieldValue("mindrushLeaderCollege"),
                            location: getFieldValue("mindrushLeaderCity"),
                            portfolio: getFieldValue("mindrushLeaderLinkedin")
                        },
                        members: [
                            {
                                name: getFieldValue("mindrushMember2Name"),
                                email: getFieldValue("mindrushMember2Email")
                            }
                        ].filter(member => member.name !== ""),
                        quizProfile: {
                            preferredCategory: getCheckedValues("quizCategory"),
                            skillConfidence: getFirstCheckedValue("quizSkillConfidence"),
                            previousExperience: getCheckedValues("quizExperience"),
                            problemSolvingAbility: getFirstCheckedValue("fastProblemSolving")
                        },
                        challengeReadiness: {
                            participationMode: getFirstCheckedValue("quizParticipationMode"),
                            deviceAvailability: getCheckedValues("deviceAvailability"),
                            teamCollaborationStyle: getCheckedValues("collaborationStyle"),
                            availabilityConfirmation: !!document.getElementById("mindrushAvailability")?.checked
                        },
                        funSection: {
                            quizFuel: getCheckedValues("quizSurvivalFuel"),
                            lastFiveSeconds: getCheckedValues("quizTimerBehavior")
                        },
                        finalConfirmation: {
                            agreeRules: !!document.getElementById("mindrushFinalAgreement")?.checked,
                            understandDecisions: !!document.getElementById("mindrushOrganizerFinal")?.checked
                        },
                        meta: {
                            source: "website",
                            version: "1.0"
                        }
                    };
                } else {
                    data = {
                        applicationId,
                        event: eventKey,
                        status: "pending",
                        submittedAt: serverTimestamp(),
                        team: {
                            teamName: getFieldValue("teamName"),
                            domain: getFieldValue("teamDomain")
                        },
                        leader: {
                            fullName: getFieldValue("leaderName"),
                            email: getFieldValue("leaderEmail"),
                            primaryPhone: getFieldValue("leaderPhone"),
                            alternatePhone: getFieldValue("leaderAltPhone"),
                            college: getFieldValue("leaderCollege"),
                            year: getFieldValue("leaderYear"),
                            city: getFieldValue("leaderCity"),
                            github: getFieldValue("leaderGithub"),
                            linkedin: getFieldValue("leaderLinkedin")
                        },
                        members: [
                            {
                                name: getFieldValue("member1Name"),
                                email: getFieldValue("member1Email"),
                                github: getFieldValue("member1Github")
                            },
                            {
                                name: getFieldValue("member2Name"),
                                email: getFieldValue("member2Email"),
                                github: getFieldValue("member2Github")
                            },
                            {
                                name: getFieldValue("member3Name"),
                                email: getFieldValue("member3Email"),
                                github: getFieldValue("member3Github")
                            }
                        ].filter(member => member.name !== ""),
                        meta: {
                            createdAt: serverTimestamp(),
                            updatedAt: serverTimestamp(),
                            source: "website",
                            version: "1.0"
                        },
                        flags: {
                            shortlisted: false,
                            winner: false,
                            checkedIn: false
                        },
                        technicalReadiness: {
                            primarySkills:   getFieldValue("primarySkills"),
                            techStack:       getFieldValue("techStack"),
                            experience:      getFieldValue("experience"),
                            cloudExperience: getFieldValue("cloudExperience"),
                            preferredDomain: getFieldValue("preferredDomain"),
                            teamStrength:    getFieldValue("teamStrength")
                        },
                        buildExecution: {
                            executionPlan:          getFieldValue("executionPlan"),
                            developmentWorkflow:    getFieldValue("developmentWorkflow"),
                            developmentEnvironment: getFieldValue("developmentEnvironment"),
                            deploymentStrategy:     getFieldValue("deploymentStrategy"),
                            apiExperience:          getFieldValue("apiExperience"),
                            hackathonExperience:    getFieldValue("hackathonExperience"),
                            rapidExecution:         getFieldValue("rapidExecution"),
                            commitAvailability:     !!document.getElementById("commitAvailability")?.checked,
                            commitParticipation:    !!document.getElementById("commitParticipation")?.checked,
                            commitRules:            !!document.getElementById("commitRules")?.checked
                        },
                        finalAcknowledgement: {
                            projectVision:      getFieldValue("projectVision"),
                            teamDeclaration:    getFieldValue("teamDeclaration"),
                            agreeRules:         !!document.getElementById("agreeRules")?.checked,
                            aiAcknowledgement:  !!document.getElementById("aiAcknowledgement")?.checked,
                            understandSelection:!!document.getElementById("understandSelection")?.checked
                        }
                    };
                }

                await setDoc(
                    doc(collection(db, "events", eventKey, "registrations"), applicationId),
                    sanitizeObject(data)
                );

                console.log("✅ Firestore Save Success:", applicationId);

                if(submitBtn){
                    submitBtn.disabled = false;
                    submitBtn.innerText = "Claim Your Spot";
                }

                deployForm.reset();

                const eventNameMap = {
                    webfix:   "Broken Web Fix Challenge",
                    mindrush: "MindRush Quiz Challenge",
                    nova:     "Nova Nexus 24H Sprint"
                };
                const eventName = eventNameMap[selectedEvent] || "Nova Nexus 24H Sprint";

                window.location.href = `success.html?applicationId=${applicationId}&eventName=${encodeURIComponent(eventName)}`;

                (async () => {
                    try {
                        const sheetRow = JSON.parse(JSON.stringify(data));
                        sheetRow.submittedAt = new Date().toISOString();
                        if(sheetRow.meta){
                            sheetRow.meta.createdAt = new Date().toISOString();
                            sheetRow.meta.updatedAt = new Date().toISOString();
                        }
                        await fetch(ENV.GOOGLE_SCRIPT_URL, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(sheetRow)
                        });
                        console.log("✅ Google Sheets Sync Success");
                    } catch(sheetError){
                        console.error("❌ Google Sheets Sync Failed:", sheetError);
                    }
                })();

} catch (error){

    console.error(
        "❌ Submission Failed:",
        error
    );

    if(submitBtn){

        submitBtn.disabled = false;

        submitBtn.innerText =
        "Claim Your Spot";

    }

    alert(
        "Submission Failed"
    );

}

}
);
}
window.addEventListener(
    "load",
    ()=>{

        window.scrollTo({
            top:0,
            behavior:"smooth"
        });

        // INJECT CSRF TOKEN INTO FORM
        const csrfInput = document.getElementById("csrfToken");
        if (csrfInput) {
            csrfInput.value = generateCsrfToken();
        }

    }
);

const adminAccess = document.getElementById("adminAccess");

if (adminAccess) {

    adminAccess.addEventListener("click", async function (e) {

        e.preventDefault();


        const enteredUsername = prompt("Enter Admin Username");

        if (!enteredUsername) return;


        const enteredPassword = prompt("Enter Admin Password");

        if (!enteredPassword) return;

        try {

            
            const adminDoc = await getDoc(
                doc(db, "admin", "credentials")
            );

            if (adminDoc.exists()) {

                const adminData = adminDoc.data();

                const realUsername = adminData.username;
                const realPassword = adminData.password;

                
                if (
                    enteredUsername === realUsername &&
                    enteredPassword === realPassword
                ) {

                  
                    sessionStorage.setItem("isAdmin", "true");

                
                    window.location.href = "./admin.html";

                } else {

                    alert("Invalid Username or Password");

                }

            } else {

                alert("Admin credentials not found");

            }

        } catch (error) {

            console.error(error);
            alert("Login Error");

        }

    });

}
const goTopBtn = document.getElementById("goTopBtn");

if(goTopBtn){

    const progressCircle = goTopBtn.querySelector(".go-top-progress");

    const circumference = 113;
    let ticking = false;

    function updateProgress() {
        const scrollTop = document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = scrollTop / scrollHeight;

        if (progressCircle) {
            progressCircle.style.strokeDashoffset = circumference - (progress * circumference);
        }

        
        if(scrollTop > 300){
            goTopBtn.classList.add("visible");
        } else {
            goTopBtn.classList.remove("visible");
        }

        ticking = false;
    }

    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(updateProgress);
            ticking = true;
        }
    }

    window.addEventListener("scroll", requestTick, { passive: true });

    goTopBtn.addEventListener("click", ()=>{

        const startY = document.documentElement.scrollTop;

        const duration = Math.min(startY * 1.2, 1800);

        const startTime = performance.now();

        function ease(t){
            return t < 0.5
                ? 4 * t * t * t
                : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }

        function step(now){

            const elapsed = now - startTime;

            const progress = Math.min(elapsed / duration, 1);

            window.scrollTo(0, startY * (1 - ease(progress)));

            if(progress < 1){
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);

    });

}

const mentorForm = document.getElementById("mentor-form");

function getMentorCheckedValues(name){
    return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(i => i.value);
}

function getMentorFirstChecked(name){
    return document.querySelector(`input[name="${name}"]:checked`)?.value || "";
}

function getMentorField(id){
    return document.getElementById(id)?.value?.trim() || "";
}

async function generateMentorApplicationId(){
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let idExists = true;
    let result = "";
    while(idExists){
        let randomPart = "";
        for(let i = 0; i < 10; i++){
            randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        result = `MN-${randomPart}`;
        const docRef = doc(db, "mentors", "mentor2027", "applications", result);
        const docSnap = await getDoc(docRef);
        idExists = docSnap.exists();
    }
    return result;
}

if(mentorForm){

    mentorForm.addEventListener("submit", async function(e){

        e.preventDefault();

        if(!mentorForm.checkValidity()){
            mentorForm.reportValidity();
            return;
        }

        const submitBtn = document.getElementById("mentorSubmitBtn");

        try{

            if(submitBtn){
                submitBtn.disabled = true;
                submitBtn.textContent = "Submitting...";
            }

            const applicationId = await generateMentorApplicationId();

            const mentorData = {
                applicationId,
                type: "mentor",
                event: "mentor2027",
                status: {
                    application: "under_review",
                    shortlist: "pending",
                    onboarding: "pending"
                },
                submittedAt: serverTimestamp(),
                personal: {
                    fullName:     getMentorField("mentorFullName"),
                    email:        getMentorField("mentorEmail"),
                    phone:        getMentorField("mentorPhone"),
                    city:         getMentorField("mentorCity"),
                    organization: getMentorField("mentorOrg"),
                    designation:  getMentorField("mentorDesignation")
                },
                technical: {
                    skills:              getMentorField("mentorSkills"),
                    yearsOfExperience:   getMentorField("mentorExperience"),
                    expertise:           getMentorField("mentorExpertise"),
                    previousExperience:  getMentorField("mentorPrevExp")
                },
                preferences: {
                    role:         getMentorFirstChecked("mentorRole"),
                    tracks:       getMentorCheckedValues("mentorTrack"),
                    availability: getMentorFirstChecked("mentorAvailability")
                },
                portfolio: {
                    linkedin:  getMentorField("mentorLinkedin"),
                    github:    getMentorField("mentorGithub"),
                    portfolio: getMentorField("mentorPortfolio")
                },
                confirmation: {
                    accurateInfo:    !!document.getElementById("mentorConfirmAccurate")?.checked,
                    codeOfConduct:   !!document.getElementById("mentorConfirmConduct")?.checked,
                    subjectToReview: !!document.getElementById("mentorConfirmReview")?.checked,
                    consentContact:  !!document.getElementById("mentorConfirmContact")?.checked
                },
                meta: {
                    source:  "website",
                    version: "1.0"
                }
            };

            await setDoc(
                doc(db, "mentors", "mentor2027", "applications", applicationId),
                mentorData
            );

            console.log("✅ Mentor Application Saved:", applicationId);

            (async () => {
                try{
                    const sheetRow = JSON.parse(JSON.stringify(mentorData));
                    sheetRow.submittedAt = new Date().toISOString();
                    await fetch(ENV.GOOGLE_SCRIPT_URL, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(sheetRow)
                    });
                    console.log("✅ Mentor Sheets Sync Done");
                } catch(err){
                    console.error("❌ Mentor Sheets Sync Failed:", err);
                }
            })();

            mentorForm.closest(".mentor-form-section").style.display = "none";

            const successSection = document.getElementById("mentorSuccessSection");
            if(successSection){
                successSection.style.display = "flex";

                const idDisplay = document.getElementById("mentorApplicationIdDisplay");
                if(idDisplay) idDisplay.textContent = applicationId;

                const nameDisplay = document.getElementById("successMentorName");
                if(nameDisplay) nameDisplay.textContent = getMentorField("mentorFullName");

                const roleDisplay = document.getElementById("successMentorRole");
                if(roleDisplay) roleDisplay.textContent = getMentorFirstChecked("mentorRole") || "Mentor";

                window.scrollTo({ top: 0, behavior: "smooth" });

                if(typeof confetti === "function"){

                    const colors = ["#7C3AED","#EC4899","#FBBC05","#34A853"];

                    function mentorBurst(ox, oy, count, spread){
                        confetti({
                            particleCount: count,
                            spread: spread,
                            origin: { x: ox, y: oy },
                            colors: colors,
                            ticks: 220,
                            gravity: 0.9,
                            scalar: 1.1,
                            drift: 0.1,
                            shapes: ["square","circle"]
                        });
                    }

                    mentorBurst(0.5, 0.4, 100, 90);

                    setTimeout(() => {
                        mentorBurst(0.2, 0.5, 60, 55);
                        mentorBurst(0.8, 0.5, 60, 55);
                    }, 300);

                    setTimeout(() => {
                        mentorBurst(0.1, 0.2, 50, 40);
                        mentorBurst(0.9, 0.2, 50, 40);
                    }, 600);

                    setTimeout(() => {
                        mentorBurst(0.5, 0.3, 80, 120);
                    }, 900);

                    let elapsed = 0;
                    const mentorInterval = setInterval(() => {
                        elapsed += 200;
                        const opacity = Math.max(0, 1 - elapsed / 3000);
                        confetti({
                            particleCount: Math.floor(12 * opacity),
                            spread: 70,
                            origin: { x: Math.random(), y: 0 },
                            colors: colors,
                            ticks: 180,
                            gravity: 1.1,
                            scalar: 0.9,
                            drift: 0.2,
                            shapes: ["square","circle"]
                        });
                        if(elapsed >= 3000) clearInterval(mentorInterval);
                    }, 200);
                }
            }

        } catch(error){

            console.error("❌ Mentor Submission Failed:", error);

            if(submitBtn){
                submitBtn.disabled = false;
                submitBtn.textContent = "Submit Mentor Application";
            }

            alert("Submission failed. Please try again.");
        }

    });
}
