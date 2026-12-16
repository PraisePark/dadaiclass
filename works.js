/*
  아빠의 AI 교실 · 허브 설정과 결과물 목록
  -------------------------------------------------
  새 결과물을 올릴 때는 아래 WORKS 목록에 한 덩어리만 복사해서 추가하면 돼요.
  (Claude에게 "이름, 주소, 한 줄 소개로 카드 하나 추가해줘"라고 말해도 돼요.)

  cat   : 카테고리. 만든 것 페이지의 칩(필터)이 이 값으로 자동으로 생겨요.
  color : 블록 색. mint, peach, butter, sky, blue, paper 중 하나.
  size  : "big" 이면 큰 블록(2칸 x 2칸). 하나만 쓰는 걸 추천해요.
  icon  : 사진이 없을 때 그리는 낙서 그림.
          sheet(A4), venn(겹친 동그라미), quiz(물음표 말풍선), check(체크 박스),
          grid(3x3 칸), pencil(연필), calendar(달력), game(게임기) 중 하나.
  share : true 면 '함께 나눠요' 페이지에 보여요. 다른 집에서도 바로 써 볼 수 있는 것만 켜요.
  guide : 이 결과물을 따라 만드는 가이드.
          { title: "가이드 이름", url: "신청 주소" } 를 넣으면 "무료 가이드" 표시가 붙어요.
          비워 두면 "가이드 준비 중"으로 보여요.
*/

window.SITE = {
  // 무료 가이드(게임 만들기) 신청 구글 폼 주소
  guideFormUrl: "",
  // 아빠들 결과물 올리기 구글 폼 주소
  submitFormUrl: "",
  // 승인된 결과물만 모은 "공개용" 시트의 CSV 주소 (파일 > 공유 > 웹에 게시 > CSV)
  // 열 이름: 이름, 링크, 소개, 분류, 만든사람, SNS, 이미지
  galleryCsvUrl: "",
  instagram: "https://instagram.com/dad.ai.class",
  // 연락하기 페이지에 보일 이메일 (브랜드용 메일을 만들면 넣기, 비우면 안 보여요)
  contactEmail: "",
  // 문의 구글 폼 주소 (선택)
  contactFormUrl: "",
  // 애드센스 승인 후 ca-pub-숫자 를 넣으면 글·도구 페이지에만 광고가 붙어요
  adsenseClient: ""
};

// 아빠들이 만든 것: 시트와 상관없이 항상 먼저 보이는 카드 (첫 예시)
window.DADS_PINNED = [
  {
    title: "빛이온이 게임창작소",
    url: "https://praisepark.github.io/dabit-daon-games/",
    desc: "형제 빛이·온이가 A4에 직접 기획하고 AI로 완성한 게임 모음이에요.",
    cat: "게임",
    by: "아빠의 AI 교실",
    sns: "https://instagram.com/dad.ai.class",
    img: "assets/game-star.webp"
  }
];

window.WORKS = [
  {
    title: "빛이온이 게임창작소",
    cat: "아이들이 만든 게임",
    desc: "형제가 A4에 직접 기획하고 AI로 완성한 게임 모음. 스타 배틀, 드래곤 키우기.",
    url: "https://praisepark.github.io/dabit-daon-games/",
    size: "big",
    color: "blue",
    share: true,
    images: ["assets/game-star.webp", "assets/game-dragon.webp"],
    guide: { title: "A4 한 장으로 시작하는 AI 게임 만들기", url: "learn.html" }
  },
  {
    title: "부모 유형 검사",
    icon: "venn",
    cat: "가족 도구",
    desc: "15문항, 3분. 나와 배우자는 어떤 부모일까요?",
    url: "https://parent-type.co.kr",
    color: "peach",
    share: true
  },
  {
    title: "내 야구 기프트는?",
    cat: "가족 도구",
    desc: "12문항으로 알아보는 우리 아이 야구 성향과 어울리는 포지션, 집에서 하는 연습까지.",
    url: "tools/baseball-gift/",
    color: "sky",
    share: true,
    images: ["tools/baseball-gift/icons/icon-512.png"],
    guide: { title: "사용법과 만든 이야기", url: "blog/baseball-gift/" }
  },
  {
    title: "온 가족 퀴즈쇼",
    icon: "quiz",
    cat: "가족 도구",
    desc: "QR로 접속하고 아빠가 사회를 보는 거실 퀴즈",
    url: "",
    color: "sky"
  },
  {
    title: "할 일 체크",
    icon: "check",
    cat: "가족 도구",
    desc: "아이들이 스스로 체크하는 우리 집 할 일",
    url: "",
    color: "mint"
  },
  {
    title: "만다라트",
    icon: "grid",
    cat: "가족 도구",
    desc: "새해 목표를 한 장에 정리하고 인쇄까지",
    url: "",
    color: "butter"
  }
];

/*
  작품 1단계 · 아이디어 모음: "아이들에게 뭐가 필요할까?"
  { title: "아이디어 이름", need: "왜 필요하다고 느꼈는지", date: "2026-12-16" }
*/
window.IDEAS = [];

/*
  작품 2단계 · 제작 검토: 만드는 게 교육에 도움이 될까? 만든다면 어떻게?
  decision : "make" (만들기로 했어요) 또는 "skip" (안 만들기로 했어요)
  { title: "이름", question: "고민한 점", decision: "make", result: "그래서 이렇게 하기로 했어요", date: "2026-12-16" }
*/
window.REVIEWS = [];

/*
  배우기: 판매와 신청은 모두 바깥 페이지(크몽, 클래스101, 구글 폼 등)로 연결해요.
  type : ebook(전자책) / guide(무료 가이드) / video(영상 강의) / ppt(PPT 강의) / file(자료)
  url 이 비어 있으면 "준비 중"으로 보여요. file 은 files/ 폴더의 파일 주소를 넣어요.
*/
window.LEARN = [
  { type: "ebook", title: "AI로 무엇을 만들지 아는 아이", desc: "AI 시대 초등 부모가 꼭 해야 할 첫 AI 교육. A4 한 장 게임 기획으로 시작하는 10단계를 실제 기록과 함께 담았어요.", url: "", price: "", where: "" },
  { type: "guide", title: "A4 한 장으로 시작하는 AI 게임 만들기", desc: "AI 교육의 첫 번째 스텝으로 아이와 게임을 만들어 보는 방법. 이메일로 신청하면 보내 드려요.", url: "", price: "무료" },
  { type: "video", title: "영상 강의", desc: "부모가 옆에서 따라 하며 볼 수 있는 짧은 영상 강의를 준비하고 있어요.", url: "" },
  { type: "ppt", title: "PPT 강의", desc: "학부모 모임이나 기관에서 쓸 수 있는 슬라이드 강의를 준비하고 있어요.", url: "" },
  { type: "file", title: "A4 게임 기획서 양식", desc: "제목, 설명, 게임 방법, 캐릭터 표를 아이가 직접 채우는 한 장짜리 양식이에요.", url: "files/a4-game-plan.pdf", price: "무료" },
  { type: "file", title: "게임 수정 기록지 양식", desc: "플레이해 보고 고칠 점을 적는 앞뒤 한 장. 형제나 부모와 교차 리뷰할 때 써요.", url: "files/game-revision-log.pdf", price: "무료" }
];
