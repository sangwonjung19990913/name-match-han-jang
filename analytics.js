/* 이름 궁합 한 장 — Google Analytics 4 방문 통계 (측정 ID G-FX72PQJCMX)
 *
 * 개인정보 보호 장치
 *  - 이 사이트의 주소에는 결과 공유용 점수·관계 값이 #해시로 붙는다.
 *    예: index.html#r=94-83-love (정순·역순 점수와 관계, 이름 없음)
 *  - 그 값이 Google로 전송되지 않도록, GA4에 보내는 page_location 은 쿼리스트링과 #해시를 뗀
 *    "출처 + 경로"(location.origin + location.pathname)만 쓴다.
 *    → gtag('set', 'page_location', …) 을 gtag('js') 보다 먼저 넣어, 향상된 측정이 보내는
 *      첫 page_view 부터 다듬어진 주소가 실리게 한다.
 *  - 이전 페이지 주소(page_referrer)도 같은 방식으로 다듬어 보낸다.
 *  - 향상된 측정의 "브라우저 방문 기록 이벤트를 토대로 한 페이지 변경사항"은 꺼 두었다
 *    (결과 화면에서 history.replaceState 로 주소가 바뀔 때 다시 page_view 를 보내지 않는다).
 *
 *  ※ gtag.js 는 이 파일이 설정 명령을 dataLayer 에 넣은 뒤에 불러온다.
 *    (HTML 에서 gtag.js 를 먼저 async 로 불러오면 Google 태그가 기본값(document.location)으로
 *     먼저 초기화되어 쿼리스트링·해시가 실릴 수 있다.)
 */
(function () {
  var GA_ID = 'G-FX72PQJCMX';

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  function clean(url) {
    try {
      var u = new URL(url, location.href);
      return u.origin + u.pathname;
    } catch (e) {
      return location.origin + location.pathname;
    }
  }

  var cleanPage = location.origin + location.pathname;

  /* gtag('js') 보다 먼저 — 이 페이지에서 나가는 모든 이벤트(향상된 측정 포함)에 적용된다. */
  gtag('set', 'page_location', cleanPage);
  gtag('set', 'page_title', document.title);
  if (document.referrer) gtag('set', 'page_referrer', clean(document.referrer));

  gtag('js', new Date());
  gtag('config', GA_ID, {
    page_location: cleanPage,
    page_title: document.title,
    send_page_view: true
  });

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
})();
