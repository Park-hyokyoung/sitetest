// JavaScript Code
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearBtn');
  const resultCount = document.getElementById('resultCount');
  const articlesContainer = document.getElementById('articlesContainer');
  const noResults = document.getElementById('noResults');

  let articlesData = [];

  // 1. JSON 데이터 로드
  fetch('조항데이터.json')
    .then(response => {
      if (!response.ok) {
        throw new Error('네트워크 응답이 올바르지 않습니다.');
      }
      return response.json();
    })
    .then(data => {
      articlesData = data;
      renderArticles(articlesData);
    })
    .catch(error => {
      console.error('데이터 로드 실패:', error);
      articlesContainer.innerHTML = `<div class="no-results"><p>데이터를 불러오는 중 오류가 발생했습니다.</p></div>`;
    });

  // 2. 검색 및 필터링 기능
  function filterArticles(keyword) {
    const trimmedKeyword = keyword.trim().toLowerCase();

    if (trimmedKeyword === '') {
      clearBtn.style.display = 'none';
      renderArticles(articlesData);
      return;
    }

    clearBtn.style.display = 'block';

    // 본문(또는 조, 제목)에 키워드가 포함된 조항 필터링
    const filtered = articlesData.filter(article => {
      const bodyText = article.본문.toLowerCase();
      const titleText = article.제목.toLowerCase();
      const numText = article.조.toLowerCase();
      return bodyText.includes(trimmedKeyword) || titleText.includes(trimmedKeyword) || numText.includes(trimmedKeyword);
    });

    renderArticles(filtered, trimmedKeyword);
  }

  // 3. 화면에 카드 표시 및 결과 건수 업데이트
  function renderArticles(articles, keyword = '') {
    articlesContainer.innerHTML = '';
    
    // 결과 건수 업데이트
    resultCount.textContent = articles.length;

    if (articles.length === 0) {
      noResults.classList.remove('hidden');
      return;
    } else {
      noResults.classList.add('hidden');
    }

    articles.forEach(article => {
      const card = document.createElement('article');
      card.className = 'article-card';

      const highlightedNum = highlightText(article.조, keyword);
      const highlightedTitle = highlightText(article.제목, keyword);
      const highlightedBody = highlightText(article.본문, keyword);

      card.innerHTML = `
        <div class="card-header">
          <span class="article-num">${highlightedNum}</span>
          <h2 class="article-title">${highlightedTitle}</h2>
        </div>
        <div class="article-content">${highlightedBody}</div>
      `;

      articlesContainer.appendChild(card);
    });
  }

  // 키워드 하이라이트 처리 함수
  function highlightText(text, keyword) {
    if (!keyword) return escapeHtml(text);
    
    const escapedKeyword = keyword.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    const regex = new RegExp(`(${escapedKeyword})`, 'gi');
    
    // HTML 이스케이프 후 mark 태그 적용
    const safeText = escapeHtml(text);
    return safeText.replace(regex, '<mark class="highlight">$1</mark>');
  }

  // HTML 이스케이프 함수
  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // 이벤트 리스너 설정
  searchInput.addEventListener('input', (e) => {
    filterArticles(e.target.value);
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    filterArticles('');
    searchInput.focus();
  });
});
