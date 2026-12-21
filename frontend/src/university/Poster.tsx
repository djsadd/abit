import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Icon from '../components/Icon'

function Students() {
  return (
    <div className="uni-art" aria-hidden="true">
      <div className="explosion" />
      <svg className="uni-photo" viewBox="860 0 1162 778">
        <defs>
          <clipPath id="student-pair">
            <path d="M942 778 926 694 930 670 970 586 962 559 964 526 985 487 965 499 1005 465
              1017 396 976 413 1016 378 1045 343 1010 354 1052 325 1007 319 1055 307
              1028 286 1060 298 1093 252 1061 239 1114 231 Q1195 126 1241 137 L1269 148
              Q1312 147 1322 203 L1345 265 1323 325 1343 382 Q1410 386 1427 427
              L1459 505 1476 584 1502 449 Q1515 394 1561 372 L1637 324 1662 316
              1638 314 1628 279 1601 241 1602 213 1591 183 1596 153 1572 173 1578 132
              1564 144 1570 103 1559 118 Q1569 61 1633 58 L1618 49 1660 56 1686 36
              1726 43 1745 35 1780 50 1802 48 1794 57 Q1854 93 1834 167 L1846 153
              1831 200 1808 249 1824 272 1840 276 1867 305 1936 324 1973 338 1974 344
              2022 367 2010 410 2013 429 1994 470 1998 486 1972 551 1978 563 1953 601
              1957 605 1928 702 1933 700 1909 778 1496 778 1488 693 1475 778Z" />
          </clipPath>
        </defs>
        <image href="/photos/welcome.webp" width="2022" height="778" clipPath="url(#student-pair)" />
      </svg>
      <svg className="uni-spark" viewBox="0 0 112 92" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round">
        <path pathLength="1" d="M8 71 47 83 M29 18 65 56 M90 6 95 40" />
      </svg>
      <div className="sticker">EST. <span>✳</span> 1998</div>
      <svg className="uni-seal" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="58" stroke="currentColor" strokeWidth="3" fill="var(--lime)" />
        <g fill="none" stroke="currentColor" strokeWidth="3.4">
          <circle cx="60" cy="60" r="43" />
          <ellipse cx="60" cy="60" rx="20" ry="43" />
          <path d="M18 60H102M24 37Q60 49 96 37M24 83Q60 71 96 83M60 17V103"/>
        </g>
      </svg>
    </div>
  )
}

export default function Poster() {
  const { t } = useTranslation()
  return (
    <section className="poster uni-poster">
      <div className="wrap poster-grid">
        <div className="manifesto">
          <div className="ticket">{t('uni.city')}</div>
          <h1>{t('uni.line1')}<br /><span>{t('uni.line2')}</span></h1>
          <p>{t('uni.intro')}</p>
          <div className="moves">
            <Link className="btn btn--lg" to="/abit">{t('uni.apply')} <Icon name="diagonal" /></Link>
            <Link className="btn btn--lg" to="/#programs">{t('nav.programs')} <Icon name="arrow" /></Link>
          </div>
        </div>
        <Students />
      </div>
    </section>
  )
}
