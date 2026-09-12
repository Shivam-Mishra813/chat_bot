
let textarea = document.querySelector("#textarea");

let submitButton = document.querySelector("#submit");

let form = document.querySelector("#form");

let chatbody = document.querySelector(".chat-body");

let thirddiv = document.querySelector(".third-div");

let fileinput = document.querySelector("#fileinput");

let fileupload = document.querySelector("#fileupload");

let userResponce = document.querySelector(".user-responce");

let mic = document.querySelector("#mic");

let stopp = document.querySelector("#stop");

let smile = document.querySelector(".smile");

const micIcon = mic.querySelector("i");

const OPENROUTER_API_KEY = process.env.OPEN_ROUTER_KEY;

const MODELS_TO_TRY = [
    "anthropic/claude-3-haiku",
    "openai/gpt-3.5-turbo",
    "openrouter/auto",
    "meta-llama/llama-3-8b-instruct:free",
    "mistralai/mistral-7b-instruct:free",
    "openchat/openchat-7b:free",
    "gryphe/mythomax-l2-13b:free",
    "undi95/toppy-m-7b:free"
];

let userfile = {
    data: null,
    mime_type: null
};

let chathistory = [];

async function callOpenRouterWithFallback(messages, requireJson = false) {
    let lastError = null;

    for (const model of MODELS_TO_TRY) {
        try {
            const response = await fetch(
                "https://openrouter.ai/api/v1/chat/completions",
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                        "Content-Type": "application/json",
                        "HTTP-Referer": window.location.href,
                        "X-Title": "Hire-n-Higher Platform"
                    },
                    body: JSON.stringify({
                        model: model,
                        messages: messages
                    })
                }
            );

            if (!response.ok) {
                const errBody = await response.text();

                throw new Error(
                    `Model ${model} failed: ${response.status} - ${errBody}`
                );
            }

            const data = await response.json();

            if (
                data.choices &&
                data.choices[0] &&
                data.choices[0].message
            ) {
                let text = data.choices[0].message.content;

                if (requireJson) {
                    text = text
                        .replace(/```json/gi, "")
                        .replace(/```/g, "")
                        .trim();

                    const firstBrace = text.indexOf("{");
                    const lastBrace = text.lastIndexOf("}");

                    if (firstBrace !== -1 && lastBrace !== -1) {
                        text = text.substring(
                            firstBrace,
                            lastBrace + 1
                        );
                    }

                    return JSON.parse(text);
                }

                return text;
            }

            throw new Error(
                `Invalid response format from model ${model}`
            );

        } catch (err) {
            console.warn(
                `[Fallback Mechanism] Attempt with ${model} failed:`,
                err.message
            );

            lastError = err;
        }
    }

    throw new Error(
        `All fallback models failed. Please try again later. Last error: ${lastError?.message}`
    );
}

textarea.addEventListener("input", () => {
    if (textarea.value.trim().length !== 0) {
        submitButton.style.cssText = "display:block";
    } else {
        submitButton.style.cssText = "display:none";
    }
});

let createchild = (inside) => {
    let botresponse = document.createElement("div");

    botresponse.classList.add("bot-response", "bot");

    botresponse.innerHTML = inside;

    botresponse.querySelector(".bot-text").style.cssText =
        "flex-direction:row";

    return botresponse;
};

let boterkotha = (kotha, botrs) => {

    kotha = marked.parse(kotha);

    kotha = kotha.replace(
        /\/\*\*\\\*\*\*([^*]+)\*\*\\\*\*\*\//g,
        "$1"
    );

    botrs.querySelector(".bot-text").style.cssText =
        "flex-direction:column";

    botrs.querySelector(".golgol").innerHTML =
        `<div class="para">${kotha}</div>`;
};

let getrequest = async (comand, botrs) => {

    textarea.disabled = true;
    fileupload.disabled = true;
    fileinput.disabled = true;
    mic.disabled = true;
    micIcon.disabled = true;
    smile.disabled = true;
    document.querySelector("#smile").disabled = true;

    let userMessage = {
        role: "user",
        content: comand
    };

    if (userfile.data) {

        if (
            userfile.mime_type &&
            userfile.mime_type.startsWith("image/")
        ) {
            userMessage.content = [
                {
                    type: "text",
                    text: comand
                },
                {
                    type: "image_url",
                    image_url: {
                        url: `data:${userfile.mime_type};base64,${userfile.data}`
                    }
                }
            ];
        }
    }

    chathistory.push(userMessage);

    try {

        let response = await callOpenRouterWithFallback(
            chathistory
        );

        console.log(response);

        boterkotha(response, botrs);

        chathistory.push({
            role: "assistant",
            content: response
        });

    } catch (error) {

        console.error(error);

        botrs.querySelector(".golgol").innerHTML =
            `<p class="para">${error.message}</p>`;

    } finally {

        textarea.disabled = false;
        fileupload.disabled = false;
        fileinput.disabled = false;
        mic.disabled = false;
        micIcon.disabled = false;
        document.querySelector("#smile").disabled = false;
        smile.disabled = false;

        userfile = {
            data: null,
            mime_type: null
        };
    }
};

let khela = (val, botrespons) => {
    getrequest(val, botrespons);
};

form.addEventListener("submit", (e) => {

    e.preventDefault();

    console.log(textarea.value);

    let newuser = document.createElement("div");

    newuser.classList.add("user-response");

    if (textarea.value.trim().length == 0) {
        return;
    }

    newuser.innerText = textarea.value.trim();

    chatbody.appendChild(newuser);

    if (userfile.data) {

        if (userfile.mime_type === "application/pdf") {

            let newuser = document.createElement("div");

            newuser.classList.add("user-response");

            newuser.innerText = "Uploaded file";

            chatbody.appendChild(newuser);

        } else if (
            userfile.mime_type &&
            userfile.mime_type.startsWith("image/")
        ) {

            let ima = document.createElement("img");

            ima.src =
                `data:${userfile.mime_type};base64,${userfile.data}`;

            let newuser = document.createElement("div");

            newuser.classList.add("user-response");

            newuser.appendChild(ima);

            chatbody.appendChild(newuser);

            ima.className = "image";
        }
    }

    chatbody.scrollTo({
        top: chatbody.scrollHeight,
        behavior: "smooth"
    });

    setTimeout(() => {

        let inside =
            '<div class="botlogo"><i class="fa-solid fa-robot"></i></div><div class="bot-text golgol"><div class="gol"></div><div class="gol"></div><div class="gol"></div></div>';

        let botrespons = createchild(inside);

        chatbody.appendChild(botrespons);

        khela(textarea.value, botrespons);

        textarea.value = "";

    }, 500);

    submitButton.style.cssText = "display:none";

    textarea.disabled = true;
    fileupload.disabled = true;
    fileinput.disabled = true;

    document.querySelector("#smile").disabled = true;

    if (thirddiv.querySelector(".cross")) {
        thirddiv.querySelector(".cross").remove();
    }

    mic.style.cssText = "display:block";

    stopp.style.cssText = "display:none";
});

fileupload.addEventListener("click", () => {
    fileinput.click();
});

fileinput.addEventListener("change", () => {

    let file = fileinput.files[0];

    if (!file) return;

    let render = new FileReader();

    render.onload = (e) => {

        userfile.data =
            e.target.result.split(",")[1];

        userfile.mime_type = file.type;

        fileinput.value = "";

        console.log(userfile);

        if (file) {

            let di = document.createElement("div");

            di.className = "cross";

            di.innerText = "❌";

            form.insertAdjacentElement(
                "afterbegin",
                di
            );

            let imageUrl =
                `data:${userfile.mime_type};base64,${userfile.data}`;

            di.style.backgroundImage =
                `url('${imageUrl}')`;

            di.style.backgroundSize = "cover";

            di.style.backgroundPosition = "center";

            di.addEventListener("click", () => {

                if (thirddiv.querySelector(".cross")) {
                    thirddiv.querySelector(".cross").remove();
                }

                userfile = {
                    data: null,
                    mime_type: null
                };

                fileupload.disabled = false;
                fileinput.disabled = false;
            });
        }
    };

    fileupload.disabled = true;
    fileinput.disabled = true;

    render.readAsDataURL(file);
});

const picker = new EmojiMart.Picker({

    theme: "light",

    skinTonePosition: "none",

    previewPosition: "none",

    onClickOutside: (e) => {

        if (e.target.id === "smile") {
            document.body.classList.toggle(
                "khelahobe"
            );
        } else {
            document.body.classList.remove(
                "khelahobe"
            );
        }
    },

    onEmojiSelect: (emoji) => {

        textarea.value =
            textarea.value + emoji.native;

        textarea.dispatchEvent(
            new Event("input")
        );
    }
});

thirddiv.insertAdjacentElement(
    "beforebegin",
    picker
);

let recognition;

if ("webkitSpeechRecognition" in window) {

    recognition = new webkitSpeechRecognition();

} else {

    alert(
        "This device doesn’t support speech recognition"
    );
}

if (recognition) {

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.lang = "en-US";

    mic.addEventListener("click", () => {

        recognition.start();

        mic.style.cssText = "display:none";

        stopp.style.cssText = "display:block";

        fileupload.disabled = true;

        fileinput.disabled = true;

        textarea.disabled = true;

        document.querySelector("#smile").disabled = true;

        smile.disabled = true;
    });

    recognition.addEventListener(
        "result",
        (e) => {

            mic.style.cssText = "display:block";

            stopp.style.cssText = "display:none";

            fileupload.disabled = false;

            fileinput.disabled = false;

            document.querySelector("#smile").disabled = false;

            textarea.disabled = false;

            smile.disabled = false;

            const transcript =
                e.results[0][0].transcript.trim();

            textarea.value += transcript;

            submitButton.style.display = "block";
        }
    );

    recognition.addEventListener(
        "end",
        () => {

            mic.style.cssText = "display:block";

            stopp.style.cssText = "display:none";

            fileupload.disabled = false;

            fileinput.disabled = false;

            document.querySelector("#smile").disabled = false;

            textarea.disabled = false;

            smile.disabled = false;
        }
    );

    recognition.addEventListener(
        "error",
        (e) => {

            mic.style.cssText = "display:block";

            stopp.style.cssText = "display:none";

            fileupload.disabled = false;

            fileinput.disabled = false;

            document.querySelector("#smile").disabled = false;

            textarea.disabled = false;

            smile.disabled = false;

            console.error(
                "Speech Recognition Error:",
                e.error
            );
        }
    );
}

let botcircle =
    document.querySelector(".botcircle");

let mainContainer =
    document.querySelector(".main-container");

let downlogo =
    document.querySelector(".down-logo");

botcircle.addEventListener("click", () => {

    mainContainer.style.cssText =
        "display:flex";

    botcircle.style.cssText =
        "display:none";
});

downlogo.addEventListener("click", () => {

    mainContainer.style.cssText =
        "display:none";

    botcircle.style.cssText =
        "display:flex";
});
````
