<p align="center">
  <img src="../icons/icon-128.png" width="80" height="80" alt="Tuck icon">
</p>

<h1 align="center">Tuck — 사이드 북마크 바</h1>

<p align="center">
  Chrome / Brave / Edge 기본 북마크 바를 화면 가장자리로 깔끔하게 옮겨보세요.<br>
  빌드 불필요 · 100% 오프라인 · 개인정보 격리 · 1x/2x 선명한 렌더링 · 부드러운 합성 레이어 애니메이션.
</p>

<p align="center">
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-informational.svg" alt="Manifest V3">
  <img src="https://img.shields.io/badge/network-0%20requests%20(offline)-success.svg" alt="100% Offline">
  <img src="https://img.shields.io/badge/locales-132%20regions%20%7C%2019%20packs-slate.svg" alt="132 Locales">
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-Hant.md">繁體中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <strong>한국어</strong> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a>
</p>

---

## 스크린샷

스크린샷은 영어 인터페이스를 보여 줍니다.

| 사이드 북마크 바 | 새 탭 |
| --- | --- |
| <a href="screenshots/01-sidebar-cascade.png"><img src="screenshots/01-sidebar-cascade.png" width="400" alt="영어 사이드바와 계단식 북마크 폴더 메뉴"></a> | <a href="screenshots/02-newtab-home.png"><img src="screenshots/02-newtab-home.png" width="400" alt="바로가기, 시계, 날짜를 표시하는 영어 새 탭"></a> |
| **홈 맞춤설정** | **설정 실시간 미리보기** |
| <a href="screenshots/03-newtab-customize.png"><img src="screenshots/03-newtab-customize.png" width="400" alt="영어 홈 맞춤설정 패널"></a> | <a href="screenshots/04-options-live-preview.png"><img src="screenshots/04-options-live-preview.png" width="400" alt="사이드바를 직접 조작할 수 있는 영어 설정 페이지"></a> |

## 주요 기능

- **모든 화면 지원**: 일반 웹페이지에서는 닫힌 Shadow DOM 가장자리 트리거와 격리 확장 `iframe`(`use_dynamic_url: true`)으로 작동합니다. 새 탭은 Chrome 스타일의 미니멀 오프라인 홈(`chrome.search.query` 기본 검색엔진, 자주 방문한 사이트/내 바로가기, 로컬 `IndexedDB` 배경화면, 통합 시계·날짜, 기본 새 탭 복구 스위치)을 제공합니다. 제한된 페이지에서는 툴바 아이콘 또는 **`Alt + Shift + B`** 로 기본 `sidePanel` 을 엽니다.
- **기본 북마크 바와 동일한 사용성**: 1단계 북마크와 비어 있지 않은 기타 북마크를 표시하며 클릭 시 2/3단계 계단식 메뉴가 펼쳐집니다. 가운데 클릭/보조 키, 우클릭 메뉴, 드래그 정렬, 키보드 탐색을 모두 지원합니다.
- **실시간 미리보기 및 맞춤 설정**: 좌/우 전환(자동 숨김 모드에서 전환 후 반대편에 **2초간** 유지), 자동 숨김/고정 슬림 바(`46px` / 아이콘+제목), 내부 경계 드래그로 너비 조절(**`160–480px`**, 더블 클릭 시 `216px`), 시스템 색상 자동 연동 및 사용자 지정 배경색 지원.
- **전 세계 132개 지역 · 19개 언어 팩 (완전 오프라인)**: 국가명 접두어 표기, RTL 지원, 검색 통합 드롭다운, 첫 실행 시 BCP 47 자동 감지.
- **성능 및 보안**: 프레임워크 없음, 백그라운드 탭 지연 로드, `backdrop-filter`·상시 `will-change` 미사용, CSP `connect-src 'none'`, `innerHTML`/`eval` 제로, `javascript:` 북마크릿 직접 실행 차단.

<p align="center">
  <img src="icon-preview-sheet.png" width="520" alt="Tuck icon preview">
</p>

## 설치 방법

[GitHub 최신 릴리스](https://github.com/Ruaridh1014/tuck/releases/latest)는 로컬 CRX 설치를 허용하는 브라우저용 서명된 `.crx`를 제공합니다. macOS 또는 Windows의 Chrome에서는 아래 단계에 따라 소스를 로드하세요.

1. `git clone https://github.com/Ruaridh1014/tuck.git`을 실행합니다.
2. `chrome://extensions` (또는 `brave://extensions`) 에서 **개발자 모드** 활성화.
3. **압축해제된 확장 프로그램을 로드합니다** 클릭 후 `manifest.json`이 있는 폴더 선택.
4. *(선택)* **`Cmd + Shift + B`** (Windows/Linux: `Ctrl + Shift + B`) 로 상단 기본 북마크 바를 숨길 수 있습니다.

## 패키징

```bash
bash scripts/package.sh
```

## 개인정보 보호 및 라이선스

[개인정보 보호정책](privacy.md) · [CONTRIBUTING.md](../CONTRIBUTING.md) · [MIT License](../LICENSE) © 2027 Ruaridh1014
