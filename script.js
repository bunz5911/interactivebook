// 현재 페이지 상태
let currentPage = 1;
const totalPages = 6;

// 페이지 이동 함수
function goToPage(pageNum) {
  if (pageNum < 1 || pageNum > totalPages) return;
  
  // 현재 페이지 비활성화
  document.getElementById(`page${currentPage}`).classList.remove('active');
  
  // 새 페이지 활성화
  currentPage = pageNum;
  document.getElementById(`page${currentPage}`).classList.add('active');
  
  // 프로그레스 바 업데이트
  updateProgressBar();
  
  // 화살표 버튼 상태 업데이트
  updateNavArrows();
  
  // 페이지 상단으로 스크롤
  window.scrollTo(0, 0);
}

// 이전 페이지로 이동
function goToPreviousPage() {
  if (currentPage > 1) {
    goToPage(currentPage - 1);
  }
}

// 다음 페이지로 이동
function goToNextPage() {
  if (currentPage < totalPages) {
    goToPage(currentPage + 1);
  }
}

// 화살표 버튼 상태 업데이트
function updateNavArrows() {
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  
  // 이전 버튼 상태
  if (currentPage <= 1) {
    prevBtn.disabled = true;
  } else {
    prevBtn.disabled = false;
  }
  
  // 다음 버튼 상태
  if (currentPage >= totalPages) {
    nextBtn.disabled = true;
  } else {
    nextBtn.disabled = false;
  }
}

// 프로그레스 바 업데이트
function updateProgressBar() {
  const progress = (currentPage / totalPages) * 100;
  const progressFill = document.getElementById('progressFill');
  progressFill.style.width = progress + '%';
  
  // 페이지 인디케이터 업데이트
  document.getElementById('currentPage').textContent = currentPage;
}

// 퀴즈 답변 선택 처리
function selectAnswer(quizNum, button, isCorrect) {
  const result = document.getElementById(`result${quizNum}`);
  const allOptions = button.parentElement.querySelectorAll('.quiz-option');
  
  // 모든 옵션 비활성화
  allOptions.forEach(opt => {
    opt.style.pointerEvents = 'none';
    if (!opt.classList.contains('correct') && !opt.classList.contains('incorrect')) {
      opt.style.opacity = '0.5';
    }
  });
  
  // 선택한 버튼 스타일 적용
  if (isCorrect) {
    button.classList.add('correct');
    result.textContent = 'Correct!';
    result.className = 'quiz-result show correct';
    
    // 퀴즈 완료 추적
    const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
    if (!userData.completedQuizzes) userData.completedQuizzes = [];
    if (!userData.completedQuizzes.includes(quizNum)) {
      userData.completedQuizzes.push(quizNum);
      localStorage.setItem('koreanLearningData', JSON.stringify(userData));
    }
  } else {
    button.classList.add('incorrect');
    result.innerHTML = '<span onclick="retryQuiz(' + quizNum + ')">Think again.</span>';
    result.className = 'quiz-result show incorrect retry';
  }
}

// 퀴즈 재시도 함수
function retryQuiz(quizNum) {
  const result = document.getElementById(`result${quizNum}`);
  const allOptions = document.querySelectorAll(`#quiz${quizNum} .quiz-option`);
  
  // 모든 옵션 다시 활성화
  allOptions.forEach(opt => {
    opt.style.pointerEvents = 'auto';
    opt.style.opacity = '1';
    opt.classList.remove('correct', 'incorrect');
  });
  
  // 결과 메시지 숨기기
  result.textContent = '';
  result.className = 'quiz-result';
}

// 터치 스와이프 제스처 지원 (모바일 스크롤과 충돌 방지)
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

document.addEventListener('touchstart', (e) => {
  const touch = e.changedTouches[0];
  touchStartX = touch.screenX;
  touchStartY = touch.screenY;
});

document.addEventListener('touchend', (e) => {
  const touch = e.changedTouches[0];
  touchEndX = touch.screenX;
  touchEndY = touch.screenY;
  handleSwipe(e);
});

function handleSwipe(e) {
  // 페이지 4(퀴즈)에서는 스와이프 네비게이션 비활성화
  if (currentPage === 4) return;

  const horizontalDiff = touchStartX - touchEndX;
  const verticalDiff = touchStartY - touchEndY;

  const horizontalDistance = Math.abs(horizontalDiff);
  const verticalDistance = Math.abs(verticalDiff);

  // 스와이프 판정 기준: 가로 이동이 세로 이동보다 충분히 크고, 최소 거리 충족
  const distanceThreshold = 70; // 최소 가로 이동 픽셀
  const dominanceRatio = 1.8;   // 가로/세로 우세 비율

  const isHorizontalSwipe =
    horizontalDistance > distanceThreshold &&
    horizontalDistance > verticalDistance * dominanceRatio;

  if (!isHorizontalSwipe) return;

  if (horizontalDiff > 0) {
    // 왼쪽으로 스와이프 (다음 페이지)
    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
  } else {
    // 오른쪽으로 스와이프 (이전 페이지)
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  }
}

// 키보드 네비게이션 지원
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' && currentPage > 1) {
    goToPage(currentPage - 1);
  } else if (e.key === 'ArrowRight' && currentPage < totalPages) {
    goToPage(currentPage + 1);
  }
});

// 오디오 재생 상태 관리
let sectionAudios = {}; // 각 섹션별 오디오 객체 저장
let sectionPlayingStates = {}; // 각 섹션별 재생 상태 저장

// 오디오 재생 함수
function playAudio(sectionNumber) {
  const button = document.querySelector(`button[onclick="playAudio(${sectionNumber})"]`);
  const svg = button.querySelector('svg');
  
  // 해당 섹션의 오디오가 없으면 새로 생성
  if (!sectionAudios[sectionNumber]) {
    const audioFile = `media/section ${sectionNumber}.mp3`;
    sectionAudios[sectionNumber] = new Audio(audioFile);
    sectionPlayingStates[sectionNumber] = false;
    
    // 오디오 재생 완료 시 버튼 상태 초기화
    sectionAudios[sectionNumber].addEventListener('ended', () => {
      sectionPlayingStates[sectionNumber] = false;
      updateButtonIcon(button, svg, false);
    });
  }
  
  const audio = sectionAudios[sectionNumber];
  const isPlaying = sectionPlayingStates[sectionNumber];
  
  if (isPlaying) {
    // 재생 중이면 정지
    audio.pause();
    sectionPlayingStates[sectionNumber] = false;
    updateButtonIcon(button, svg, false);
    console.log(`Paused audio for section ${sectionNumber}`);
  } else {
    // 정지 상태면 재생
    audio.play().then(() => {
      sectionPlayingStates[sectionNumber] = true;
      updateButtonIcon(button, svg, true);
      console.log(`Playing audio for section ${sectionNumber}`);
      
      // 오디오 재생 횟수 증가 및 즐겨찾기 섹션 추가
      incrementAudioPlays();
      addFavoriteSection(`Section ${sectionNumber}`);
    }).catch(error => {
      console.error('오디오 재생 실패:', error);
      alert(`Section ${sectionNumber} 오디오 재생에 실패했습니다.`);
    });
  }
}

// 버튼 아이콘 업데이트 함수
function updateButtonIcon(button, svg, isPlaying) {
  if (isPlaying) {
    // 재생 중일 때는 정지 아이콘 (사각형)
    svg.innerHTML = '<path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>';
  } else {
    // 정지 상태일 때는 재생 아이콘 (삼각형)
    svg.innerHTML = '<path d="M8 5v14l11-7z"/>';
  }
}

// 전체 이야기 오디오 재생 함수
let audioPlayer = null;

function playEntireAudio() {
  if (audioPlayer) {
    // 이미 재생 중이면 중지
    if (!audioPlayer.paused) {
      audioPlayer.pause();
      audioPlayer.currentTime = 0;
      return;
    }
  }
  
  // 새로운 오디오 재생
  audioPlayer = new Audio('media/electro.mp3');
  audioPlayer.play();
  
  audioPlayer.onended = () => {
    console.log('오디오 재생 완료');
  };
  
  audioPlayer.onerror = (error) => {
    console.error('오디오 재생 오류:', error);
    alert('오디오 파일을 재생할 수 없습니다.');
  };
}

// 업로드된 파일 저장
let uploadedAudioFile = null;

// 음성 파일 업로드 처리
function handleAudioUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('audio/')) {
    alert('오디오 파일만 업로드 가능합니다.');
    return;
  }

  uploadedAudioFile = file;
  
  // 파일 이름 표시
  document.getElementById('fileName').textContent = file.name;
  document.getElementById('fileNameDisplay').textContent = file.name;
  
  // 오디오 플레이어에 파일 설정
  const audioPlayer = document.getElementById('audioPlayer');
  audioPlayer.src = URL.createObjectURL(file);
  
  // 업로드된 파일 표시 영역 보이기
  document.getElementById('uploadedFile').style.display = 'block';
}

// 파일 삭제
function removeFile() {
  uploadedAudioFile = null;
  document.getElementById('audioFileInput').value = '';
  document.getElementById('fileName').textContent = '';
  document.getElementById('uploadedFile').style.display = 'none';
  document.getElementById('audioPlayer').src = '';
}

// AssemblyAI API 설정
const ASSEMBLY_AI_API_KEY = '83e157712d14483b96c202912d3b63ed'; // AssemblyAI API 키 입력
const ASSEMBLY_AI_UPLOAD_ENDPOINT = 'https://api.assemblyai.com/v2/upload';
const ASSEMBLY_AI_TRANSCRIPT_ENDPOINT = 'https://api.assemblyai.com/v2/transcript';

// AI 평가 함수
async function evaluateSpeech() {
  if (!uploadedAudioFile) {
    alert('먼저 음성 파일을 업로드해주세요.');
    return;
  }

  // 파일 크기 확인 (25MB 제한)
  if (uploadedAudioFile.size > 25 * 1024 * 1024) {
    alert('파일 크기는 25MB 이하여야 합니다.');
    return;
  }

  const targetText = "전기도 안녕히 주무세요 하고 인사했고, 밖의 가로등은 깜빡이며 꺼졌다.";
  const evaluationResult = document.getElementById('evaluationResult');
  const scoreDisplay = document.getElementById('scoreDisplay');
  
  // 점수 표시 슬롯 숨기기
  scoreDisplay.style.display = 'none';
  
  // 로딩 표시
  evaluationResult.innerHTML = `
    <div class="evaluation-box">
      <p>파일을 분석 중입니다...</p>
    </div>
  `;

  try {
    // 1단계: 파일 업로드
    const audioData = await uploadedAudioFile.arrayBuffer();
    const uploadResponse = await fetch(ASSEMBLY_AI_UPLOAD_ENDPOINT, {
      method: 'POST',
      headers: {
        'authorization': ASSEMBLY_AI_API_KEY,
        'content-type': 'application/octet-stream',
      },
      body: audioData
    });

    const uploadData = await uploadResponse.json();
    
    if (!uploadData.upload_url) {
      throw new Error('파일 업로드 실패');
    }

    // 2단계: 전사 요청
    const transcriptResponse = await fetch(ASSEMBLY_AI_TRANSCRIPT_ENDPOINT, {
      method: 'POST',
      headers: {
        'authorization': ASSEMBLY_AI_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        audio_url: uploadData.upload_url,
        language_code: 'ko', // 한국어
      })
    });

    const transcriptData = await transcriptResponse.json();
    const transcriptId = transcriptData.id;

    // 3단계: 전사 완료 대기 (폴링)
    let transcriptResult = await waitForTranscript(transcriptId);

    if (transcriptResult.status === 'completed') {
      const recognizedText = transcriptResult.text;
      
      // 비교 영역에 인식된 텍스트 표시
      document.getElementById('recognizedSentence').textContent = recognizedText;
      document.getElementById('comparisonArea').style.display = 'block';
      
      // 원문과 비교하여 점수 계산
      const scores = calculateScores(recognizedText, targetText);
      
      // 점수 표시 슬롯에 점수 표시
      const scoreDisplay = document.getElementById('scoreDisplay');
      scoreDisplay.style.display = 'block';
      document.getElementById('totalScoreDisplay').textContent = scores.total;
      document.getElementById('accuracyScore').textContent = scores.accuracy + '%';
      document.getElementById('naturalnessScore').textContent = scores.naturalness + '%';
      document.getElementById('pronunciationScore').textContent = scores.pronunciation + '%';
      document.getElementById('scoreFeedback').textContent = scores.feedback;
      
      // 평가 결과는 간단하게 표시
      evaluationResult.innerHTML = `
        <div class="evaluation-box">
          <p style="color: var(--text-muted); font-size: 14px; margin-top: 12px;">평가가 완료되었습니다. 위의 점수를 확인해주세요.</p>
        </div>
      `;
      
      // 발음 점수 저장 및 통계 업데이트
      addPronunciationScore(scores.total);
      incrementSpeakingTests();
    } else {
      throw new Error('전사 처리 실패: ' + transcriptResult.status);
    }
  } catch (error) {
    console.error('평가 오류:', error);
    evaluationResult.innerHTML = `
      <div class="evaluation-box">
        <p style="color: var(--error);">평가 중 오류가 발생했습니다.</p>
        <p style="font-size: 14px; margin-top: 8px;">참고: AssemblyAI API 키를 설정해주세요.</p>
        <p style="font-size: 12px; margin-top: 4px;">오류 내용: ${error.message}</p>
      </div>
    `;
  }
}

// AssemblyAI 전사 완료 대기 함수
async function waitForTranscript(transcriptId) {
  const maxAttempts = 60; // 최대 2분 대기
  let attempts = 0;

  while (attempts < maxAttempts) {
    const response = await fetch(`${ASSEMBLY_AI_TRANSCRIPT_ENDPOINT}/${transcriptId}`, {
      headers: {
        'authorization': ASSEMBLY_AI_API_KEY,
      }
    });

    const data = await response.json();

    if (data.status === 'completed' || data.status === 'error') {
      return data;
    }

    // 2초 대기 후 재시도
    await new Promise(resolve => setTimeout(resolve, 2000));
    attempts++;
  }

  throw new Error('전사 처리 시간 초과');
}

// 파일을 base64로 변환
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// 점수 계산 함수
function calculateScores(recognizedText, targetText) {
  // 레벤슈타인 거리를 사용한 정확도 계산
  const accuracy = calculateAccuracy(recognizedText, targetText);
  
  // 자연스러움 평가 (단어 순서, 흐름 등을 고려)
  const naturalness = calculateNaturalness(recognizedText, targetText);
  
  // 발음 평가 (유사도 기반)
  const pronunciation = calculatePronunciation(recognizedText, targetText);
  
  const total = Math.round((accuracy + naturalness + pronunciation) / 3);
  
  // 피드백 생성
  const feedback = generateFeedback(accuracy, naturalness, pronunciation, recognizedText, targetText);
  
  return {
    accuracy,
    naturalness,
    pronunciation,
    total,
    feedback
  };
}

// 정확도 계산 (레벤슈타인 거리 기반)
function calculateAccuracy(str1, str2) {
  const len1 = str1.length;
  const len2 = str2.length;
  const matrix = Array(len1 + 1).fill(null).map(() => Array(len2 + 1).fill(0));
  
  for (let i = 0; i <= len1; i++) matrix[i][0] = i;
  for (let j = 0; j <= len2; j++) matrix[0][j] = j;
  
  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  
  const distance = matrix[len1][len2];
  const maxLen = Math.max(len1, len2);
  return Math.round(((maxLen - distance) / maxLen) * 100);
}

// 자연스러움 평가
function calculateNaturalness(recognizedText, targetText) {
  const targetWords = targetText.split(/\s+/);
  const recognizedWords = recognizedText.split(/\s+/);
  
  let matches = 0;
  targetWords.forEach(word => {
    if (recognizedWords.includes(word)) matches++;
  });
  
  return Math.round((matches / targetWords.length) * 100);
}

// 발음 평가 (간단한 유사도 기반)
function calculatePronunciation(recognizedText, targetText) {
  // 한국어 특성을 고려한 간단한 평가
  const targetChars = targetText.split('');
  const recognizedChars = recognizedText.split('');
  
  let matches = 0;
  const minLen = Math.min(targetChars.length, recognizedChars.length);
  
  for (let i = 0; i < minLen; i++) {
    if (targetChars[i] === recognizedChars[i]) matches++;
  }
  
  return Math.round((matches / targetChars.length) * 100);
}

// 피드백 생성
function generateFeedback(accuracy, naturalness, pronunciation, recognizedText, targetText) {
  const avgScore = (accuracy + naturalness + pronunciation) / 3;
  
  if (avgScore >= 90) {
    return '완벽합니다! 발음과 억양이 매우 자연스럽고 정확합니다.';
  } else if (avgScore >= 80) {
    return '좋습니다! 대부분의 발음이 정확하지만, 일부 단어를 더 명확하게 발음하면 더 좋습니다.';
  } else if (avgScore >= 70) {
    return '괜찮은 수준입니다. 몇 가지 단어의 발음을 더 연습하면 점수가 올라갑니다.';
  } else {
    return '발음을 개선할 여지가 있습니다. 천천히 또박또박 발음하는 연습을 해보세요.';
  }
}

// 초기 프로그레스 바 설정
document.addEventListener('DOMContentLoaded', () => {
  updateProgressBar();
  updateNavArrows();
  initializeDashboard();
});

// Dashboard Functions

// 대시보드 초기화
function initializeDashboard() {
  loadUserData();
  updateDashboardStats();
  updatePronunciationChart();
  updateGoals();
}

// 사용자 데이터 로드
function loadUserData() {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  
  // 기본값 설정
  if (!userData.totalVisits) userData.totalVisits = 0;
  if (!userData.totalAudioPlays) userData.totalAudioPlays = 0;
  if (!userData.totalSpeakingTests) userData.totalSpeakingTests = 0;
  if (!userData.learningStreak) userData.learningStreak = 0;
  if (!userData.pronunciationScores) userData.pronunciationScores = [];
  if (!userData.difficultSentences) userData.difficultSentences = [];
  if (!userData.favoriteSections) userData.favoriteSections = [];
  if (!userData.lastVisitDate) userData.lastVisitDate = null;
  
  // 방문 횟수 증가
  const today = new Date().toDateString();
  if (userData.lastVisitDate !== today) {
    userData.totalVisits++;
    userData.lastVisitDate = today;
    
    // 학습 연속일 계산
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (userData.lastVisitDate === yesterday.toDateString()) {
      userData.learningStreak++;
    } else {
      userData.learningStreak = 1;
    }
  }
  
  localStorage.setItem('koreanLearningData', JSON.stringify(userData));
}

// 대시보드 통계 업데이트
function updateDashboardStats() {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  
  document.getElementById('totalVisits').textContent = userData.totalVisits || 0;
  document.getElementById('totalAudioPlays').textContent = userData.totalAudioPlays || 0;
  document.getElementById('totalSpeakingTests').textContent = userData.totalSpeakingTests || 0;
  document.getElementById('learningStreak').textContent = userData.learningStreak || 0;
  
  // 발음 점수 요약 업데이트
  const scores = userData.pronunciationScores || [];
  if (scores.length > 0) {
    const latest = scores[scores.length - 1];
    const best = Math.max(...scores);
    const average = scores.reduce((a, b) => a + b, 0) / scores.length;
    
    document.getElementById('latestScore').textContent = latest + '/100';
    document.getElementById('bestScore').textContent = best + '/100';
    document.getElementById('averageScore').textContent = Math.round(average) + '/100';
  }
  
  // 어려운 문장 목록 업데이트
  updateDifficultSentencesList();
  
  // 즐겨찾기 섹션 목록 업데이트
  updateFavoriteSectionsList();
}

// 어려운 문장 목록 업데이트
function updateDifficultSentencesList() {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  const sentences = userData.difficultSentences || [];
  const container = document.getElementById('difficultSentencesList');
  
  if (sentences.length === 0) {
    container.innerHTML = '<p class="empty-state">No difficult sentences saved yet. Click "Add to Review" on any sentence while reading!</p>';
    return;
  }
  
  container.innerHTML = sentences.map((sentence, index) => `
    <div class="sentence-item">
      <div class="sentence-text">${sentence}</div>
      <button class="remove-btn" onclick="removeDifficultSentence(${index})">Remove</button>
    </div>
  `).join('');
}

// 어려운 문장 추가
function addDifficultSentence(sentence) {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  if (!userData.difficultSentences) userData.difficultSentences = [];
  
  if (!userData.difficultSentences.includes(sentence)) {
    userData.difficultSentences.push(sentence);
    localStorage.setItem('koreanLearningData', JSON.stringify(userData));
    updateDifficultSentencesList();
  }
}

// 어려운 문장 제거
function removeDifficultSentence(index) {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  userData.difficultSentences.splice(index, 1);
  localStorage.setItem('koreanLearningData', JSON.stringify(userData));
  updateDifficultSentencesList();
}

// 즐겨찾기 섹션 목록 업데이트
function updateFavoriteSectionsList() {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  const favorites = userData.favoriteSections || [];
  const container = document.getElementById('favoriteSectionsList');
  
  if (favorites.length === 0) {
    container.innerHTML = '<p class="empty-state">No favorite sections yet. Keep listening to build your favorites!</p>';
    return;
  }
  
  container.innerHTML = favorites.map((section, index) => `
    <div class="favorite-item">
      <div class="favorite-text">${section.name} (${section.plays} plays)</div>
      <button class="remove-btn" onclick="removeFavoriteSection(${index})">Remove</button>
    </div>
  `).join('');
}

// 즐겨찾기 섹션 추가
function addFavoriteSection(sectionName) {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  if (!userData.favoriteSections) userData.favoriteSections = [];
  
  const existing = userData.favoriteSections.find(s => s.name === sectionName);
  if (existing) {
    existing.plays++;
  } else {
    userData.favoriteSections.push({ name: sectionName, plays: 1 });
  }
  
  localStorage.setItem('koreanLearningData', JSON.stringify(userData));
  updateFavoriteSectionsList();
}

// 즐겨찾기 섹션 제거
function removeFavoriteSection(index) {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  userData.favoriteSections.splice(index, 1);
  localStorage.setItem('koreanLearningData', JSON.stringify(userData));
  updateFavoriteSectionsList();
}

// 발음 점수 차트 업데이트
function updatePronunciationChart() {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  const scores = userData.pronunciationScores || [];
  
  if (scores.length === 0) {
    document.getElementById('pronunciationChart').style.display = 'none';
    return;
  }
  
  // 간단한 텍스트 차트 (Canvas 대신)
  const chartContainer = document.querySelector('.progress-chart');
  chartContainer.innerHTML = `
    <div style="text-align: center; margin-bottom: 16px;">
      <h4>Pronunciation Score Trend</h4>
      <div style="display: flex; justify-content: space-between; align-items: end; height: 100px; margin: 20px 0;">
        ${scores.map((score, index) => `
          <div style="display: flex; flex-direction: column; align-items: center;">
            <div style="width: 20px; height: ${score}px; background-color: var(--primary); margin-bottom: 8px; border-radius: 2px;"></div>
            <span style="font-size: 12px;">${index + 1}</span>
          </div>
        `).join('')}
      </div>
      <p style="font-size: 12px; color: var(--text-secondary);">Test attempts (latest: ${scores[scores.length - 1]}/100)</p>
    </div>
  `;
}

// 목표 진행률 업데이트
function updateGoals() {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  
  // 목표 1: 모든 스토리 섹션 완료
  const completedSections = userData.completedSections || [];
  const goal1Percent = Math.round((completedSections.length / 8) * 100);
  document.getElementById('goal1Fill').style.width = goal1Percent + '%';
  document.getElementById('goal1Percent').textContent = goal1Percent + '%';
  
  // 목표 2: 80점 이상 발음 점수
  const scores = userData.pronunciationScores || [];
  const bestScore = scores.length > 0 ? Math.max(...scores) : 0;
  const goal2Percent = Math.min(Math.round((bestScore / 80) * 100), 100);
  document.getElementById('goal2Fill').style.width = goal2Percent + '%';
  document.getElementById('goal2Percent').textContent = goal2Percent + '%';
  
  // 목표 3: 모든 퀴즈 완료
  const completedQuizzes = userData.completedQuizzes || [];
  const goal3Percent = Math.round((completedQuizzes.length / 20) * 100);
  document.getElementById('goal3Fill').style.width = goal3Percent + '%';
  document.getElementById('goal3Percent').textContent = goal3Percent + '%';
}

// 오디오 재생 횟수 증가
function incrementAudioPlays() {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  userData.totalAudioPlays = (userData.totalAudioPlays || 0) + 1;
  localStorage.setItem('koreanLearningData', JSON.stringify(userData));
}

// 발음 테스트 완료 횟수 증가
function incrementSpeakingTests() {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  userData.totalSpeakingTests = (userData.totalSpeakingTests || 0) + 1;
  localStorage.setItem('koreanLearningData', JSON.stringify(userData));
}

// 발음 점수 추가
function addPronunciationScore(score) {
  const userData = JSON.parse(localStorage.getItem('koreanLearningData') || '{}');
  if (!userData.pronunciationScores) userData.pronunciationScores = [];
  userData.pronunciationScores.push(score);
  localStorage.setItem('koreanLearningData', JSON.stringify(userData));
}
