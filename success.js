window.addEventListener(
    "load",
    ()=>{

        window.scrollTo({
            top:0,
            behavior:"smooth"
        });

        const params = new URLSearchParams(window.location.search);
        const applicationId = params.get("applicationId");
        const eventName = params.get("eventName") || "Nova Nexus 24H Sprint";
        const applicationIdText = document.getElementById("applicationIdText");
        const successEventName = document.getElementById("successEventName");
        const copyBtn = document.getElementById("copyBtn");

        if(applicationIdText){
            applicationIdText.innerText = applicationId || "--";
        }

        if(successEventName){
            successEventName.innerText = eventName;
        }

        if(copyBtn){
            if(!applicationId){
                copyBtn.disabled = true;
                copyBtn.innerText = "Copy";
            } else {
                copyBtn.addEventListener(
                    "click",
                    ()=>{
                        navigator.clipboard.writeText(applicationId).then(()=>{
                            copyBtn.innerText = "Copied";
                            setTimeout(()=>{
                                copyBtn.innerText = "Copy";
                            }, 2000);
                        });
                    }
                );
            }
        }

        if(typeof confetti === "function"){
            const colors = ["#4285F4","#EA4335","#FBBC05","#34A853"];
            function burst(originX, originY, count, spread){
                confetti({
                    particleCount: count,
                    spread: spread,
                    origin: { x: originX, y: originY },
                    colors: colors,
                    ticks: 220,
                    gravity: 0.9,
                    scalar: 1.1,
                    drift: 0.1,
                    shapes: ["square", "circle"]
                });
            }

            burst(0.5, 0.4, 100, 90);
            setTimeout(() => {
                burst(0.2, 0.5, 60, 55);
                burst(0.8, 0.5, 60, 55);
            }, 300);

            setTimeout(() => {
                burst(0.1, 0.2, 50, 40);
                burst(0.9, 0.2, 50, 40);
            }, 600);

            setTimeout(() => {
                burst(0.5, 0.3, 80, 120);
            }, 900);
            let elapsed = 0;
            const interval = setInterval(() => {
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
                    shapes: ["square", "circle"]
                });
                if(elapsed >= 3000) clearInterval(interval);
            }, 200);

        }

    }
);