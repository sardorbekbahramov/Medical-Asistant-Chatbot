const typingForm = document.querySelector('.typing-form');
const chatList = document.querySelector('.chat-list');
const suggestions = document.querySelectorAll('.suggestion-list .suggestion');
const toggleThemeButton = document.querySelector('#toggle-theme-button');
const deleteChatButton = document.querySelector('#delete-chat-button');





let userMessage = null;
let isResponseGenerating = false;

// API configuration
const API_KEY = 'AIzaSyBcWvL-SXDycxufqKbMo-sGLbvewgFsWlw'; // Replace with your actual API key
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;


// Load theme preference from local storage on page load
const loadLocalStorageData = () => {
    const savedChats = localStorage.getItem('savedChats');
    const isLightMode = localStorage.getItem('themeColor') === 'light_mode';

    document.body.classList.toggle('light_mode', isLightMode);
    toggleThemeButton.innerText = isLightMode ? 'dark_mode' : 'light_mode';

    chatList.innerHTML = savedChats || ''; // Load saved chats if available

    document.body.classList.toggle('hide-header', savedChats); // Hide header if there are saved chats
    chatList.scrollTo(0, chatList.scrollHeight); // Scroll to the bottom of the chat list

}
loadLocalStorageData();

// Function to create message element
const createMessageElement = (content, ...classes)=> {
    const div = document.createElement('div');
    div.classList.add('message', ...classes);
    div.innerHTML = content;
    return div;
}

// Function to show typing effect word by word
const showTypingEffect = (textElement, text, incomingMessageDiv) => {
    const words = text.split(' ');
    let currentWordIndex = 0;
    const typingInterval = setInterval(() => {
        // Append the next word to the text element 
        textElement.innerHTML += (currentWordIndex === 0 ? '' : ' ') + words[currentWordIndex++];
        incomingMessageDiv.scrollIntoView({ behavior: 'smooth' }); 
        incomingMessageDiv.querySelector(".icon").classList.add("hide");

        // Stop the interval when all words have been displayed
        if (currentWordIndex === words.length) {
            clearInterval(typingInterval);
            isResponseGenerating = false;
            incomingMessageDiv.querySelector(".icon").classList.remove("hide");
            localStorage.setItem('savedChats', chatList.innerHTML); // Save chats to local storage
        }
        chatList.scrollTo(0, chatList.scrollHeight); // Scroll to the bottom of the chat list
    }, 25);
}

// Function to generate API response
const generateAPIResponse = async (incomingMessageDiv) => {
    const textElement = incomingMessageDiv.querySelector('.text');

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    role: 'user',
                    parts: [{ text: userMessage}]
                }]
                // generationConfig: {
                //     temperature: 0.2,
                //     maxOutputTokens: 200,     
                //     topP: 0.8,
                //     topK: 40
                // } 
            })
        }); 

        const data = await response.json();
        console.log(data);
        
        if (!response.ok) {
            throw new Error(data.error.message || 'API request failed');
        }

        const apiResponse = data?.candidates?.[0]?.content?.parts?.[0]?.text?.replace(/\*\*(.*?)\*\*/g, '$1') || "Sorry, at the time I cannot support with this question.";
        showTypingEffect(textElement, apiResponse, incomingMessageDiv);

    } catch (error) {
        isResponseGenerating = false;
        textElement.innerHTML = `Error: ${error.message}`;
        textElementclassList.add('error');
    } finally {
        incomingMessageDiv.classList.remove('loading');
        
        
    }
}

//================================ Function to show loading animation ==============================
const showLoadingAnimation = () => {
    const html = `<div class="message-content">
                    <img src="../Picture/Google-Gemini-Logo-Transparent-thumb-removebg-preview.png" alt="User" class="avatar">
                    <p class="text"></p>

                    <div class="loading-indicator">
                        <div class="loading-bar"></div>
                        <div class="loading-bar"></div>
                        <div class="loading-bar"></div>
                    </div>
                </div>
                <span onclick = "copyMessage(this)" class="icon material-symbols-outlined">content_copy</span>`;
    
    const incomingMessageDiv = createMessageElement(html, 'incoming', 'loading');
    chatList.appendChild(incomingMessageDiv);

    chatList.scrollTo(0, chatList.scrollHeight); // Scroll to the bottom of the chat list
    generateAPIResponse(incomingMessageDiv);
}

//====================== Function to copy message to clipboard =========================
const copyMessage = (copyIcon) => {
    const messageText = copyIcon.parentElement.querySelector('.text').innerText;

    navigator.clipboard.writeText(messageText);
    copyIcon.innerText = 'done_all'; // Change icon to indicate success
    

    setTimeout(() => copyIcon.innerText = 'content_copy', 1000);
}

//============================ Function to create and append message element =================
const handleOutgoingChat = async () => {
    userMessage = typingForm.querySelector(".typing-input").value.trim() || userMessage;
    if (!userMessage || isResponseGenerating) return; // Prevent sending empty messages

    isResponseGenerating = true;
    
    const html = `<div class="message-content">
                    <img src="../Picture/smiling-woman-doctor-lab-coat-stethoscope-professional-medical-avatar-illustration-400005732.webp" alt="Ai asist" class="avatar">
                    <p class="text"></p>
                </div>`;
    
    const outgoingMessageDiv = createMessageElement(html, 'outgoing');
    outgoingMessageDiv.querySelector('.text').innerHTML = userMessage;
    chatList.appendChild(outgoingMessageDiv);

    typingForm.reset(); // Reset the form
    chatList.scrollTo(0, chatList.scrollHeight); // Scroll to the bottom of the chat list
    document.body.classList.add('hide-header'); // Hide header when chat starts
    setTimeout(showLoadingAnimation, 500); // Show loading animation after a short delay
}

// ============================  Handle suggestion click searching ============================
    suggestions.forEach(suggestion => {
        suggestion.addEventListener('click', () => {
            const suggestedText = suggestion.querySelector('.text').innerText;  
            typingForm.querySelector(".typing-input").value = suggestedText;
            handleOutgoingChat();
        });
    });

// ============================  Handle theme toggle button click ============================
toggleThemeButton.addEventListener('click', () => {
   const isLightMode = document.body.classList.toggle('light_mode');
   localStorage.setItem('themeColor', isLightMode ? 'light_mode' : 'dark_mode');
   toggleThemeButton.innerText = isLightMode ? 'dark_mode' : 'light_mode';
            
});
// ============================  Handle delete chat button click ============================
deleteChatButton.addEventListener('click', () => {
    if (confirm("Are you sure you want to delete the chat history?")) {
        localStorage.removeItem('savedChats');
        loadLocalStorageData();
    }
});

// ============================  Handle copy icon click ======================================
typingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    handleOutgoingChat();
});