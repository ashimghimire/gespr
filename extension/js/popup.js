document.addEventListener("DOMContentLoaded", () => {
    const extractBtn = document.getElementById("extract");
  
    function extractTextOnly(html) {
      const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // Remove all <script> tags
    doc.querySelectorAll('script').forEach(script => script.remove());

    // Return cleaned HTML as string
    return doc.documentElement.outerHTML;
    }
    extractBtn.addEventListener("click", async () => {
      // 1. Get instruction text
      const instruction = document.querySelector(".instructions").innerText.trim();
  
      // 2. Query active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
      if (!tab?.id) {
        console.error("No active tab found");
        return;
      }
  
      // 3. Inject script into page to grab HTML
      chrome.scripting.executeScript(
        {
          target: { tabId: tab.id },
          func: () => document.documentElement.outerHTML, // run inside page
        },
        (results) => {
          if (chrome.runtime.lastError) {
            console.error("Script injection failed: ", chrome.runtime.lastError);
            return;
          }
  
          const html = results?.[0]?.result || "";
          const safeHTML = extractTextOnly(html);

          // 4. Build payload
          const payload = {
            url: tab.url,
            html: safeHTML,
            instruction: instruction,
          };
  
          console.log("Payload:", payload);
  
          
          fetch("http://localhost:3000/injest", {
            method: "POST",
            headers: { "Content-Type": "application/json","Authorization":`Bearer ${token}` },
            body: JSON.stringify(payload),
          }).then(r => r.json())
            .then(resp => console.log("Server response:", resp))
            .catch(err => console.error("Error posting:", err));
        }
       
      );
    });
  });
  