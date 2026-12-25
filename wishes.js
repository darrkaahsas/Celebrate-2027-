// Celebrate 2027 — wish library.
// 22 wishes: every one of the 11 categories has one English and one Hindi wish.
// {r} is replaced with the receiver's name (or nickname). The sender's name is shown as the signature.
// Each wish has its own colour pair (c) that drives the card's palette.
window.CELEBRATE_WISHES = [
  // Love and Relationship
  { key: 'love-en', cat: 'love', label: 'Love and Relationship', lang: 'en', c: ['#ff4f8b', '#ffd36e'],
    text: '{r}, you are the most beautiful chapter of my story. May 2027 bring us closer, deeper and happier than ever. Happy New Year, my love.' },
  { key: 'love-hi', cat: 'love', label: 'Love and Relationship', lang: 'hi', c: ['#ff4f8b', '#ffd36e'],
    text: '{r}, तुम्हारे साथ हर पल एक नई कहानी है। साल 2027 हमारे प्यार को और गहरा करे और हर सपना सच करे। नववर्ष मंगलमय हो!' },

  // Family
  { key: 'family-en', cat: 'family', label: 'Family', lang: 'en', c: ['#ffb347', '#ff6b35'],
    text: 'Dear {r}, your blessings have guided every step of our journey. May 2027 fill our home with laughter, health and togetherness. Happy New Year!' },
  { key: 'family-hi', cat: 'family', label: 'Family', lang: 'hi', c: ['#ffb347', '#ff6b35'],
    text: 'प्रिय {r}, परिवार की खुशियाँ सबसे बड़ी दौलत हैं। नया साल 2027 हमारे घर में सुख, स्वास्थ्य और प्यार लेकर आए। नववर्ष की हार्दिक शुभकामनाएँ!' },

  // Friends
  { key: 'friends-en', cat: 'friends', label: 'Friends', lang: 'en', c: ['#36d1dc', '#5b86e5'],
    text: '{r}, thanks for every late-night chai, every crazy plan and every laugh. Here is to more adventures in 2027. Cheers to us!' },
  { key: 'friends-hi', cat: 'friends', label: 'Friends', lang: 'hi', c: ['#36d1dc', '#5b86e5'],
    text: 'मेरे यार {r}, तेरी दोस्ती मेरे जीवन का सबसे कीमती तोहफ़ा है। 2027 में नई मंज़िलें, नई यादें और ढेर सारी मस्ती हो!' },

  // Emotional
  { key: 'emotional-en', cat: 'emotional', label: 'Emotional', lang: 'en', c: ['#c77dff', '#e0c3fc'],
    text: '{r}, some years teach us what truly matters, and you are that lesson. May 2027 bring gentle healing, quiet joy and a heart full of peace.' },
  { key: 'emotional-hi', cat: 'emotional', label: 'Emotional', lang: 'hi', c: ['#c77dff', '#e0c3fc'],
    text: '{r}, तुम्हारी मुस्कान मेरे दिल का सुकून है। नया साल 2027 तुम्हारे हर दर्द को मरहम और हर आँसू को मुस्कान दे।' },

  // Motivational
  { key: 'motivational-en', cat: 'motivational', label: 'Motivational', lang: 'en', c: ['#ff9a3c', '#ff4d6d'],
    text: '{r}, the year ahead is a blank page. Write boldly, dream big and never stop climbing. 2027 is yours to conquer!' },
  { key: 'motivational-hi', cat: 'motivational', label: 'Motivational', lang: 'hi', c: ['#ff9a3c', '#ff4d6d'],
    text: '{r}, हर सुबह एक नया मौका है। हिम्मत रखो, मेहनत करो और 2027 में अपने सपनों को उड़ान दो। तुम कर सकते हो!' },

  // Funny
  { key: 'funny-en', cat: 'funny', label: 'Funny', lang: 'en', c: ['#f9f871', '#00c9a7'],
    text: '{r}, my New Year resolution: eat less, sleep more, and still be the most awesome person I know. Good luck with the first two!' },
  { key: 'funny-hi', cat: 'funny', label: 'Funny', lang: 'hi', c: ['#f9f871', '#00c9a7'],
    text: '{r}, इस साल का रिज़ॉल्यूशन: कम काम, ज़्यादा मस्ती और मेरे साथ ज़्यादा चाय! Happy 2027 😄' },

  // Success and Career
  { key: 'success-en', cat: 'success', label: 'Success and Career', lang: 'en', c: ['#f7c948', '#e0a800'],
    text: '{r}, your hard work is about to pay off in big ways. May 2027 open doors to success, recognition and every win you have dreamed of.' },
  { key: 'success-hi', cat: 'success', label: 'Success and Career', lang: 'hi', c: ['#f7c948', '#e0a800'],
    text: '{r}, तुम्हारी मेहनत रंग लाएगी। साल 2027 में कामयाबी, पहचान और नई ऊँचाइयाँ तुम्हारे कदम चूमें।' },

  // Spiritual
  { key: 'spiritual-en', cat: 'spiritual', label: 'Spiritual', lang: 'en', c: ['#ffe29a', '#ffd778'],
    text: 'May the light of the divine guide you, {r}. May 2027 bring peace to your mind, blessings to your home and grace to your path.' },
  { key: 'spiritual-hi', cat: 'spiritual', label: 'Spiritual', lang: 'hi', c: ['#ffe29a', '#ffd778'],
    text: 'ईश्वर की कृपा {r} पर सदा बनी रहे। नववर्ष 2027 आपके जीवन में शांति, सेहत और आशीर्वाद लेकर आए। शुभ नववर्ष!' },

  // Royal and Luxury
  { key: 'royal-en', cat: 'royal', label: 'Royal and Luxury', lang: 'en', c: ['#d4af37', '#c9a8ff'],
    text: 'To {r}, a true royal spirit: may 2027 crown you with grandeur, golden moments and a reign of endless success.' },
  { key: 'royal-hi', cat: 'royal', label: 'Royal and Luxury', lang: 'hi', c: ['#d4af37', '#c9a8ff'],
    text: '{r}, आपका व्यक्तित्व राजसी है। नया साल 2027 आपके जीवन में वैभव, सम्मान और सुनहरे पल लेकर आए। शुभ नववर्ष!' },

  // Universal
  { key: 'universal-en', cat: 'universal', label: 'Universal', lang: 'en', c: ['#5ee7df', '#b490ca'],
    text: '{r}, wishing you a year full of light, love and little miracles. Happy New Year 2027!' },
  { key: 'universal-hi', cat: 'universal', label: 'Universal', lang: 'hi', c: ['#5ee7df', '#b490ca'],
    text: '{r}, आपके जीवन में प्रकाश, प्रेम और छोटे-छोटे चमत्कार भरे रहें। नववर्ष 2027 की हार्दिक शुभकामनाएँ!' },

  // Business and Corporate
  { key: 'business-en', cat: 'business', label: 'Business and Corporate', lang: 'en', c: ['#4facfe', '#00f2fe'],
    text: 'Dear {r}, thank you for your trust and partnership. May 2027 bring growth, prosperity and new milestones for you and your team.' },
  { key: 'business-hi', cat: 'business', label: 'Business and Corporate', lang: 'hi', c: ['#4facfe', '#00f2fe'],
    text: 'आदरणीय {r}, आपके विश्वास और सहयोग के लिए धन्यवाद। नया साल 2027 आपके व्यवसाय में प्रगति और समृद्धि लेकर आए। नववर्ष की शुभकामनाएँ!' }
];

// Helper: find a wish by key. Falls back to the universal English wish.
window.findWishByKey = function (key) {
  return window.CELEBRATE_WISHES.find(function (w) { return w.key === key; })
    || window.CELEBRATE_WISHES.find(function (w) { return w.key === 'universal-en'; });
};

// Helper: build the final greeting text for a receiver.
window.buildWishText = function (wish, receiverDisplay) {
  return wish.text.split('{r}').join(receiverDisplay);
};
