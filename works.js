/*
  네 아이 아빠의 AI 교실 · 허브 설정과 결과물 목록
  -------------------------------------------------
  새 작품을 올릴 때는 아래 WORKS 목록에 한 덩어리를 추가하고, build/content.js 에 소개와
  '따라 만들어보기'를 쓴 다음 `node build/build.js` 를 돌려요. (Claude에게 부탁해도 돼요.)

  id    : 작품 주소가 돼요. works/<id>/ 가 상세, works/<id>/make/ 가 따라 만들어보기예요.
  cat   : 종류. 게임 / 계획·기록 / 검사·카드        who : 아이 혼자 / 온 가족 / 부모
  color : 블록 색. mint, peach, butter, sky, blue, paper 중 하나.
  size  : "big" 이면 홈에서 큰 블록(2칸 x 2칸). 하나만 써요.
  images: 아이콘 그림. 없으면 icon 이름의 낙서 그림을 그려요 (assets/site.js 의 D 목록).
  soon  : 아직 써 볼 수 없는 작품의 상태 문구. url 은 비워 둬요.
  share : true 면 '함께 나눠요' 페이지에 보여요.
*/

window.SITE = {
  // 준비 중(주소가 빈) 작품·전자책·강의·가이드를 보일지. false: 숨김 (2026-12-21, 애드센스 심사 동안 미완성 표시를 없앰)
  showSoon: false,
  // 무료 가이드(게임 만들기) 신청 구글 폼 주소. 비어 있으면 머리 메뉴 버튼이 '따라 만들어보기'로 가요
  guideFormUrl: "",
  // 아빠들 결과물 올리기 구글 폼 주소
  submitFormUrl: "",
  // 승인된 결과물만 모은 "공개용" 시트의 CSV 주소 (파일 > 공유 > 웹에 게시 > CSV)
  // 열 이름: 이름, 링크, 소개, 분류, 만든사람, SNS, 이미지
  galleryCsvUrl: "",
  instagram: "https://instagram.com/dad.ai.class",
  // 연락하기 페이지에 보일 이메일 (비우면 안 보여요)
  contactEmail: "beyondcommon.official@gmail.com",
  // 문의 구글 폼 주소 (선택)
  contactFormUrl: "",
  // 광고는 부모 유형 테스트에만 싣고(야구 기프트는 2026-12-21 광고 뺌) 이 사이트 자체 페이지에는 싣지 않아요.
  // 자체 페이지에 싣고 싶어지면 ca-pub-숫자 를 넣고, 그 페이지 <body> 에 data-ads="on" 을 붙여요.
  adsenseClient: ""
};

// 아빠들이 만든 것: 시트와 상관없이 항상 먼저 보이는 카드 (첫 예시)
window.DADS_PINNED = [
  {
    title: "빛이온이 게임창작소",
    url: "https://praisepark.github.io/dabit-daon-games/",
    desc: "형제 빛이·온이가 A4에 직접 기획하고 AI로 완성한 게임 모음이에요.",
    cat: "게임",
    by: "네 아이 아빠의 AI 교실",
    sns: "https://instagram.com/dad.ai.class",
    img: "assets/game-star.webp"
  }
];

window.WORKS = [
  { id: "game-hub", title: "빛이온이 게임창작소", cat: "게임", who: "온 가족",
    desc: "우리 집 아이들이 기획한 게임을 모아 둔 게임 사이트", url: "https://praisepark.github.io/dabit-daon-games/", color: "blue",
    images: ["assets/works/icon-star-battle.webp", "assets/works/icon-dragon-keeper.webp"], size: "big", share: true },
  { id: "star-battle", title: "스타 배틀", cat: "게임", who: "아이 혼자",
    desc: "풀숲에서 만난 몬스터와 겨루고 친구로 모으는 게임", url: "https://praisepark.github.io/dabit-daon-games/games/star-battle/index.html", color: "mint",
    images: ["assets/works/icon-star-battle.webp"] },
  { id: "dragon-keeper", title: "드래곤 키우기", cat: "게임", who: "아이 혼자",
    desc: "알에서 깨어난 드래곤을 어른으로 키우는 게임", url: "https://praisepark.github.io/dabit-daon-games/games/dragon-keeper/index.html", color: "peach",
    images: ["assets/works/icon-dragon-keeper.webp"] },
  { id: "parent-type", title: "부모 유형 검사", cat: "검사·카드", who: "부모",
    desc: "15문항, 3분. 나와 배우자는 어떤 부모일까요?", url: "play/parent-types/", color: "butter",
    icon: "venn", share: true },
  { id: "mandalart", title: "만다라차트", cat: "계획·기록", who: "온 가족",
    desc: "새해 목표 하나를 할 일 64개로 펼쳐 한 장으로 인쇄", url: "play/mandalart/", color: "sky",
    icon: "grid", share: true },
  { id: "trainer-tag", title: "내 캐릭터 트레이너 태그", cat: "검사·카드", who: "온 가족",
    desc: "앞면은 아이 캐릭터, 뒷면은 내 QR. 태그스타용 스티커", url: "works/trainer-tag/#files", color: "peach",
    images: ["assets/works/icon-trainer-tag.webp"], share: true },
  { id: "baseball-king", title: "야구 타격왕", cat: "게임", who: "아이 혼자",
    desc: "공이 날아오면 화면을 눌러 치는 8비트 야구 게임", url: "https://praisepark.github.io/dabit-daon-games/games/baseball-king/index.html", color: "butter",
    images: ["assets/works/icon-baseball-king.webp"] },
  { id: "secret", title: "비밀!", cat: "게임", who: "온 가족",
    desc: "마을에 숨은 마피아를 찾는 게임. 혼자서도 할 수 있어요", url: "https://praisepark.github.io/dabit-daon-games/games/secret/index.html", color: "sky",
    images: ["assets/works/icon-secret.webp"] },
  { id: "vacation-book", title: "나의 방학 책", cat: "계획·기록", who: "아이 혼자",
    desc: "하루하루 적은 방학 기록을 책 한 권으로 인쇄", url: "play/vacation-book/", color: "blue",
    images: ["play/vacation-book/icon-192.png"], share: true },
  { id: "baseball-gift", title: "내 야구 기프트는?", cat: "검사·카드", who: "온 가족",
    desc: "자세 사진 4장으로 능력치가 담긴 야구 카드를 만들어요", url: "play/baseball-gift/", color: "mint",
    images: ["play/baseball-gift/icon-512.png"], share: true },
  { id: "star-catch", title: "별 받기", cat: "게임", who: "아이 혼자",
    desc: "떨어지는 별을 바구니로 받는 30초 연습 게임", url: "play/star-catch/", color: "peach",
    icon: "star", share: true },
  { id: "checklist", title: "우리 가족 체크리스트", cat: "계획·기록", who: "온 가족",
    desc: "아빠도 같이 표시하는 우리 집 할 일 표", url: "", color: "mint",
    icon: "check", soon: "다시 만드는 중" },
  { id: "quiz-show", title: "다함께 퀴즈왕", cat: "게임", who: "온 가족",
    desc: "TV가 사회자, 휴대폰이 답안지가 되는 거실 퀴즈쇼", url: "play/quiz-show/", color: "butter",
    images: ["play/quiz-show/icon-192.png"], share: true }
];

/*
  배우기: 판매와 신청은 모두 바깥 페이지(크몽, 클래스101, 구글 폼 등)로 연결해요.
  type : ebook(전자책) / lecture(강의) / guide(무료 가이드, 자료에 보여요) / file(자료)
  url 이 비어 있으면 "준비 중"으로 보여요. file 은 files/ 폴더의 파일 주소를 넣어요.
*/
window.LEARN = [
  { type: "ebook", title: "AI로 무엇을 만들지 아는 아이", desc: "AI 시대 초등 부모가 꼭 해야 할 첫 AI 교육. A4 한 장 게임 기획으로 시작하는 10단계를 실제 기록과 함께 담았어요.", url: "", price: "", where: "" },
  { type: "lecture", title: "AI 활용법", desc: "부모가 먼저 알아 두면 좋은 AI 쓰는 법을 차근차근 보여 드려요.", url: "" },
  { type: "lecture", title: "게임 만드는 과정", desc: "아이의 A4 기획서가 AI로 진짜 게임이 되기까지, 실제 과정을 따라가요.", url: "" },
  { type: "lecture", title: "아이에게 알려 주는 과정", desc: "아이 옆에서 부모가 무엇을 하고 무엇을 하지 않는지, 가르치는 방법을 다뤄요.", url: "" },
  { type: "guide", title: "A4 한 장으로 시작하는 AI 게임 만들기", desc: "AI 교육의 첫 번째 스텝으로 아이와 게임을 만들어 보는 방법. 이메일로 신청하면 보내 드려요.", url: "", price: "무료" },
  { type: "file", title: "A4 게임 기획서 양식", desc: "제목, 설명, 게임 방법, 캐릭터 표를 아이가 직접 채우는 한 장짜리 양식이에요.", url: "files/a4-game-plan.pdf", price: "무료" },
  { type: "file", title: "게임 수정 기록지 양식", desc: "플레이해 보고 고칠 점을 적는 앞뒤 한 장. 형제나 부모와 교차 리뷰할 때 써요.", url: "files/game-revision-log.pdf", price: "무료" }
];
