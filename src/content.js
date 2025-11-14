// ব্যাকগ্রাউন্ড স্ক্রিপ্ট থেকে মেসেজ শোনার জন্য
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "AUTH_STATE_CHANGED") {
    if (request.isLoggedIn) {
      console.log("User is logged in. Running the script.");
      main();
    } else {
      console.log("User is not logged in. Script will not run.");
      // প্রয়োজনে, লগআউট হলে চলমান ফাংশনালিটি বন্ধ করার কোড এখানে যোগ করা যেতে পারে।
    }
  }
});

// প্রথমে ব্যাকগ্রাউন্ড স্ক্রিপ্ট থেকে অথেন্টিকেশন স্ট্যাটাস চেক করবে
chrome.runtime.sendMessage({ type: "GET_AUTH_STATE" }, (response) => {
  if (response && response.isLoggedIn) {
    console.log("User is logged in. Running the script.");
    // ব্যবহারকারী লগইন করা থাকলেই শুধুমাত্র মূল ফাংশনটি চলবে
    main();
  } else {
    console.log("User is not logged in. Script will not run.");
  }
});


function main() {
  // আপনার দেওয়া UserScript এর সম্পূর্ণ কোডটি এখানে কপি-পেস্ট করুন
  (function() {
      'use strict';

      // --- সাহায্যকারী ফাংশন ---
      const toBengaliNumber = (num) => String(num).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
      const toEnglishNumber = (str) => {
          if (typeof str !== 'string') return 0;
          const parsed = parseInt(str.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)), 10);
          return isNaN(parsed) ? 0 : parsed;
      };
      const getCommentBox = () => document.querySelector("#KhotianRegistrationThree textarea, textarea.comments, textarea[name='comments']");

      const COMMENT_MAP = {
          DONG_CORRECTION: 'মালিকের নাম সংশোধন করা হল',
          PING_CORRECTION: 'মালিকের পিতার নাম সংশোধন করা হল',
          ADDRESS_CORRECTION: 'মালিকের ঠিকানা সংশোধন করা হল',
          PLOT_ADDED: 'নতুন দাগে জমি যুক্ত করা হল',
          OWNER_ADDED: 'নতুন মালিক যুক্ত করা হল'
      };

      // --- মূল ফাংশনসমূহ ---
      function getRequiredCommentsState() {
          const required = new Set();
          document.querySelectorAll('input[type="text"], input:not([type])').forEach(input => {
              if (input.value.includes('দং')) required.add(COMMENT_MAP.DONG_CORRECTION);
              if (input.value.includes('পিং')) required.add(COMMENT_MAP.PING_CORRECTION);
          });
          document.querySelectorAll('[id^="ownerAddress"]').forEach(field => {
              if (field.value.trim() === "" || field.value.includes("নিজ")) {
                  required.add(COMMENT_MAP.ADDRESS_CORRECTION);
              }
          });
          return required;
      }

      function getPresentCommentsState(commentBox) {
          const present = new Set();
          if (!commentBox || !commentBox.value) return present;
          const currentText = commentBox.value;
          Object.values(COMMENT_MAP).forEach(commentText => {
              if (currentText.includes(commentText)) present.add(commentText);
          });
          return present;
      }

      function cleanAllInputs() {
          document.querySelectorAll('input[type="text"], input:not([type])').forEach(input => {
              const originalValue = input.value;
              if (originalValue.includes('দং') || originalValue.includes('পিং') || originalValue.includes('দিং') || originalValue.includes('পিতা')) {
                  input.value = originalValue.replace(/^\s*(দং|পিং|দিং|পিতা)\s*/, '').replace(/\s*(দং|পিং|দিং|পিতা)\s*$/, '');
                  input.dispatchEvent(new Event('input', { bubbles: true }));
              }
          });
          document.querySelectorAll('[id^="ownerAddress"]').forEach(field => {
              const text = field.value.trim();
              if (text === "" || text.includes("নিজ")) {
                  field.value = text.replace(/নিজ/g, "পুরন্দরপুর").trim() || "পুরন্দরপুর";
                  field.dispatchEvent(new Event('input', { bubbles: true }));
              }
          });
      }

      function applyMissingComments(missingComments, commentBox) {
          if (missingComments.size === 0 || !commentBox) return;
          let currentText = commentBox.value.trim();
          const lines = currentText ? currentText.split('\n').filter(Boolean) : [];
          let lastNum = lines.reduce((max, line) => Math.max(max, toEnglishNumber(line.match(/^([০-৯]+)/)?.[1])), 0);
          missingComments.forEach(commentText => {
              lastNum++;
              const newLine = `${toBengaliNumber(lastNum)}। ${commentText} ।`;
              currentText += (currentText ? '\n' : '') + newLine;
          });
          commentBox.value = currentText;
          commentBox.dispatchEvent(new Event('input', { bubbles: true }));
      }

      function autoSelectDropdowns() {
          const surveyDropdown = Array.from(document.querySelectorAll('select')).find(sel => sel.labels?.[0]?.textContent.includes('ভূমি জরিপের ধরন'));
          if (surveyDropdown) {
              const rsOption = Array.from(surveyDropdown.options).find(opt => opt.text.trim() === 'আর এস');
              if (rsOption && surveyDropdown.value !== rsOption.value) {
                  surveyDropdown.value = rsOption.value;
                  surveyDropdown.dispatchEvent(new Event('change', { bubbles: true }));
              }
          }
          const sourceDropdown = Array.from(document.querySelectorAll('select')).find(sel => sel.labels?.[0]?.textContent.includes('মালিকানা সূত্র'));
          if (sourceDropdown) {
              const lastSurveyOption = Array.from(sourceDropdown.options).find(opt => opt.text.trim() === 'ই-নামজারি');
              if (lastSurveyOption && sourceDropdown.value !== lastSurveyOption.value) {
                  sourceDropdown.value = lastSurveyOption.value;
                  sourceDropdown.dispatchEvent(new Event('change', { bubbles: true }));
              }
          }
      }

      function setupCommentBoxListener() {
          const commentBox = getCommentBox();
          if (commentBox && !commentBox.dataset.listenerAttached) {
              commentBox.addEventListener('keydown', function(event) {
                  if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      const cursorPosition = this.selectionStart;
                      const text = this.value;
                      const textBeforeCursor = text.substring(0, cursorPosition);
                      const currentLine = textBeforeCursor.split('\n').pop();
                      const match = currentLine.match(/^([০-৯]+)[\.।]\s*/);
                      let newLineContent = '\n';
                      if (match) {
                          const nextNum = toEnglishNumber(match[1]) + 1;
                          newLineContent = `\n${toBengaliNumber(nextNum)}। `;
                      }
                      this.value = `${text.substring(0, cursorPosition)}${newLineContent}${text.substring(this.selectionEnd)}`;
                      this.selectionStart = this.selectionEnd = cursorPosition + newLineContent.length;
                  }
              });
              commentBox.dataset.listenerAttached = 'true';
          }
      }

      function setupPaidYearSync() {
          const selector = `[id="paid_year"]`;
          document.querySelectorAll(selector).forEach(dropdown => {
              if (dropdown.dataset.syncAttached === 'true') return;
              dropdown.addEventListener('change', (event) => {
                  const changedElement = event.target;
                  const selectedValue = changedElement.value;
                  if (changedElement.name && changedElement.name.includes('[start_year]')) {
                      document.querySelectorAll(selector).forEach(otherDropdown => {
                          if (otherDropdown !== changedElement && otherDropdown.name && otherDropdown.name.includes('[start_year]')) {
                              otherDropdown.value = selectedValue;
                          }
                      });
                  }
              });
              dropdown.dataset.syncAttached = 'true';
          });
      }

      function setupPlotButtonListener() {
          const plotButton = document.querySelector("#PlusItem22");
          if (plotButton && !plotButton.dataset.plotListenerAttached) {
              plotButton.addEventListener('click', () => {
                  const commentBox = getCommentBox();
                  if (!commentBox || commentBox.value.includes(COMMENT_MAP.PLOT_ADDED)) return;

                  let currentText = commentBox.value.trim();
                  const lines = currentText ? currentText.split('\n').filter(Boolean) : [];
                  let lastNum = lines.reduce((max, line) => Math.max(max, toEnglishNumber(line.match(/^([০-৯]+)/)?.[1])), 0);

                  lastNum++;
                  const newLine = `${toBengaliNumber(lastNum)}। ${COMMENT_MAP.PLOT_ADDED} ।`;
                  commentBox.value += (currentText ? '\n' : '') + newLine;
                  commentBox.dispatchEvent(new Event('input', { bubbles: true }));
              });
              plotButton.dataset.plotListenerAttached = 'true';
          }
      }

      function setupEntryVerifyListener() {
          const verifyButton = document.querySelector("#entry-verify");
          if (verifyButton && !verifyButton.dataset.verifyListenerAttached) {
              verifyButton.addEventListener('click', () => {
                  const commentBox = getCommentBox();
                  if (!commentBox || commentBox.value.includes(COMMENT_MAP.OWNER_ADDED)) {
                      return;
                  }

                  let currentText = commentBox.value.trim();
                  const lines = currentText ? currentText.split('\n').filter(Boolean) : [];
                  let lastNum = lines.reduce((max, line) => Math.max(max, toEnglishNumber(line.match(/^([০-৯]+)/)?.[1])), 0);

                  lastNum++;
                  const newLine = `${toBengaliNumber(lastNum)}। ${COMMENT_MAP.OWNER_ADDED} ।`;
                  commentBox.value += (currentText ? '\n' : '') + newLine;
                  commentBox.dispatchEvent(new Event('input', { bubbles: true }));
              });
              verifyButton.dataset.verifyListenerAttached = 'true';
          }
      }

      let isRunning = false;
      function masterTaskRunner() {
          if (isRunning) return;
          isRunning = true;

          const requiredComments = getRequiredCommentsState();
          const commentBox = getCommentBox();
          const presentComments = getPresentCommentsState(commentBox);
          const missingComments = new Set([...requiredComments].filter(c => !presentComments.has(c)));

          cleanAllInputs();
          applyMissingComments(missingComments, commentBox);
          autoSelectDropdowns();
          setupCommentBoxListener();
          setupPaidYearSync();
          setupPlotButtonListener();
          setupEntryVerifyListener();

          isRunning = false;
      }

      let timeoutId;
      const debouncedRunner = () => {
          clearTimeout(timeoutId);
          timeoutId = setTimeout(masterTaskRunner, 400);
      };

      window.addEventListener('load', debouncedRunner);
      const observer = new MutationObserver(debouncedRunner);
      observer.observe(document.body, { childList: true, subtree: true });
  })();
}