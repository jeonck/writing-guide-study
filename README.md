# 영어 읽기·작문 메타인지 스터디

[OpenStax *Writing Guide with Handbook*](https://openstax.org/books/writing-guide/pages/1-unit-introduction)의 20개 장과 핸드북 구조를 따라, **읽고 끝내지 않고 꺼내 쓰며 공부**하도록 만든 한국어·영어 정적 웹앱입니다. 빌드 과정이 없습니다.

**사이트:** https://jeonck.github.io/writing-guide-study/

## 기능

| 메뉴 | 내용 |
|---|---|
| 교재 | 챕터별 직관 한 줄, 장르 체크리스트, 쓰기 과정, 편집 포인트, 용어, 기억술, 연습 과제 |
| 카드 | 영어 용어와 편집 규칙 카드(간격 반복 1·3·7·14·30일). 답 보기 전 예측 후 실제 결과 기록 |
| 문장교정 | 50문항 은행(문장 경계, 쉼표, 아포스트로피, 일치, 대명사, 시제, 평행, 혼동어). 진단 + 확신도 |
| 독해 | 직접 쓴 지문 8편. 읽기 전 점수 예측, 읽기 속도(WPM) 측정, 이해 문제 + 확신도 |
| 퀴즈 | 챕터별 개념·함정 객관식 + 확신도. 확신 오답은 착각 노트로 |
| 작문랩 | 예측 점수 → 직접 쓰기(또는 개념 백지복습) → 체크리스트 자기 채점 |
| 암기법 / 내 기록 | 챕터별 틀, 확신도 보정 차트, 독해 기록, 약점 유형, JSON 내보내기·가져오기 |

한국어/영어 전환 버튼을 지원하며, 학습 기록은 브라우저 `localStorage`에만 저장됩니다. 작문랩에서 쓴 글은 저장되지 않습니다.

## 구조

```
index.html, style.css, app.js
data/a.js b.js c.js   챕터 1~21 (모든 문장은 [한국어, English] 쌍)
data/edit.js          문장교정 문제은행
data/read.js          독해 지문과 문제
```

## 라이선스와 출처

OpenStax *Writing Guide with Handbook* (Michelle Bachelor Robinson, Maria Jerskey, Toby Fulwiler 외)은 **CC BY 4.0** 입니다. 이 앱의 요약·체크리스트·문항·지문은 직접 작성한 파생물로, 변경 사항을 밝히고 같은 **CC BY 4.0** 으로 공개합니다. OpenStax의 공식 제품이 아니며 보증을 받지 않았습니다.
