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
  reads : 작품 상세 페이지 아래 '함께 읽을 글'. [{ title, desc, url }] (AI가 아닌 육아 칼럼처럼 이야기 메뉴에 안 넣는 글)
  id    : 넣으면 작품 상세 페이지(work.html#id)가 생겨요. 첫 화면 → 체험해 보기 → 제작 과정 → 따라 만들기.
  shot  : 작품 첫 화면 캡처 (phone: true 면 휴대폰 화면 모양)
  process : { idea: 아이디어, review: 제작 검토, result: 결과물 } 비워 둔 단계는 보이지 않아요
  learn : 따라 만들기 연결. "ebook", "guide" 또는 { title, desc, url, go }
  guide : 이 결과물을 따라 만드는 가이드.
          { title: "가이드 이름", url: "신청 주소" } 를 넣으면 "무료 가이드" 표시가 붙어요.

  주소(url)가 빈 작품·자료는 '준비 중'이에요. SITE.showSoon 이 false 면 사이트 어디에도 보이지 않아요.
  준비가 끝나면 주소를 넣으면 바로 나타나요.
*/

window.SITE = {
  // 준비 중(주소가 빈) 작품·전자책·강의·가이드를 보일지. false: 숨김 (2026-12-21, 애드센스 심사 동안 미완성 표시를 없앰)
  showSoon: false,
  // 무료 가이드(게임 만들기) 신청 구글 폼 주소. 비어 있으면 머리 메뉴 버튼이 '무료 양식'(배우기 > 자료)으로 가요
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
    by: "아빠의 AI 교실",
    sns: "https://instagram.com/dad.ai.class",
    img: "assets/game-star.webp"
  }
];

window.WORKS = [
  {
    id: "game-hub",
    title: "빛이온이 게임창작소",
    cat: "아이들이 만든 게임",
    desc: "형제가 A4에 직접 기획하고 AI로 완성한 게임 모음. 스타 배틀, 드래곤 키우기.",
    url: "https://praisepark.github.io/dabit-daon-games/",
    size: "big",
    color: "blue",
    share: true,
    images: ["assets/game-star.webp", "assets/game-dragon.webp"],
    guide: { title: "A4 한 장으로 시작하는 AI 게임 만들기", url: "learn.html" },
    process: {
      idea: "아이들이 게임을 하고 싶어 했어요. 막는 대신 \"그럼 직접 만들어 보자\"고 했어요.",
      review: "AI 시대에 아이에게 필요한 건 문제를 정의하고 기획하는 힘이라고 봤어요. 아이가 가장 신나게 기획할 수 있는 주제가 게임이라, 부모가 정한 테두리 안에서 만들어 보기로 했어요.",
      result: "빛이는 드래곤 키우기, 온이는 스타 배틀을 A4에 기획하고 AI로 완성했어요. 해 보고 고칠 점을 적어 다시 고쳐 올려요."
    },
    learn: ["ebook", "guide", { title: "A4 게임 기획서 · 수정 기록지 양식", desc: "아이와 함께 채우는 인쇄용 양식이에요. 가입 없이 바로 내려받아요.", url: "learn.html#files", go: "양식 받기" }]
  },
  {
    id: "parent-type",
    title: "부모 유형 검사",
    icon: "venn",
    cat: "가족 도구",
    desc: "15문항, 3분. 나와 배우자는 어떤 부모일까요?",
    url: "play/parent-types/",
    color: "peach",
    share: true,
    shot: "assets/works/parent-type.webp",
    process: {
      idea: "아내와 저는 둘 다 사범대를 나왔지만, 아이를 키우는 교육관은 서로 달랐어요. 주변 부모들과 아이 키우는 이야기를 나누다 보니 교육관이 달라 부딪히는 부부가 많았고, 저희 부부는 오히려 교육 궁합이 잘 맞는다는 걸 알게 됐어요. 서로 어떤 유형인지, 배우자와 어떻게 합을 맞추면 되는지 알 수 있다면 좋겠다 싶어 만들었어요.",
      review: "저희도 처음엔 마찰이 생길 조짐이 있었어요. 그때 서로의 교육관을 나누고, 누가 어떤 교육에 더 마음을 쓸 수 있는지 봤어요. 지금은 아내가 책 읽기·영어·숙제 같은 전반적인 교육을, 저는 체육·놀이·전략처럼 지식 밖의 교육을 맡아요. 제가 저녁을 차리고 설거지하는 동안 아내가 아이들 책을 읽어 주는 식이에요. 덕분에 아이 교육으로 다투지 않게 됐어요. 그래서 이 검사도 누가 더 좋은 부모인지가 아니라, 둘이 어떻게 나눠 맡으면 좋은지를 보여 주도록 만들었어요.",
      result: "실제 육아 상황 15문항에 답하면 27가지 부모 유형 중 하나를 알려 주고, 배우자와의 양육 궁합도 볼 수 있어요."
    },
    reads: [
      { title: "나와 똑같은 사람과 결혼했다면", desc: "378쌍을 계산해 찾은 닮은 부부의 육아 사각지대. 우리 부부 이야기도 담았어요.", url: "play/parent-types/column/same-type-couple/" },
      { title: "바닥에 드러누운 아이 앞에서", desc: "떼쓰기 문항이 재는 건 아이가 아니라 부모예요. 아파트 복도에서 있었던 일.", url: "play/parent-types/column/tantrum-behind/" },
      { title: "아이가 겪고 있는 걸, 부모는 얼마나 알고 있을까", desc: "지금 답해 보는 7가지 질문.", url: "play/parent-types/column/awareness-check/" },
      { title: "헬리콥터를 넘어, 이제는 군대와 직장까지", desc: "관여의 적정선은 어디인지 세 가지 기준으로 정리했어요.", url: "play/parent-types/column/involvement-line/" },
      { title: "나는 잘하고 있는 부모인가", desc: "확신과 유연함 사이에서 기준을 세우는 법.", url: "play/parent-types/column/parenting-confidence/" }
    ],
    learn: []
  },
  {
    id: "baseball-gift",
    title: "내 야구 기프트는?",
    cat: "가족 도구",
    desc: "타격·투구 자세 사진 4장으로 능력치와 등급이 담긴 나만의 야구 카드를 만들어요.",
    url: "play/baseball-gift/",
    color: "sky",
    share: true,
    images: ["play/baseball-gift/icon-512.png"],
    shot: "assets/works/baseball-gift.webp",
    phone: true,
    guide: { title: "사용법", url: "blog/baseball-gift/" },
    process: {
      idea: "아이들이 요즘 야구에 푹 빠져 있어요.",
      review: "",
      result: "타자는 준비·로딩·임팩트·피니시, 투수는 와인드업·다리 들기·릴리스·피니시 사진 4장으로 능력치와 등급 카드를 만들어요."
    },
    learn: [{ title: "사용법", desc: "사진 찍는 요령부터 카드 저장까지 정리했어요.", url: "blog/baseball-gift/", go: "사용법 읽기" }]
  },
  { title: "온 가족 퀴즈쇼", icon: "quiz", cat: "가족 도구", desc: "QR로 접속하고 아빠가 사회를 보는 거실 퀴즈", url: "", color: "sky" },
  { title: "할 일 체크", icon: "check", cat: "가족 도구", desc: "아이들이 스스로 체크하는 우리 집 할 일", url: "", color: "mint" },
  { title: "만다라트", icon: "grid", cat: "가족 도구", desc: "새해 목표를 한 장에 정리하고 인쇄까지", url: "", color: "butter" }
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
