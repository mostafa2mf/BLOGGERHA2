export default function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <symbol id="bell" viewBox="0 0 24 24">
          <path d="M6 10a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20.500h4" />
        </symbol>
        <symbol id="home" viewBox="0 0 24 24">
          <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />
        </symbol>
        <symbol id="look" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="6.500" />
          <path d="M16 16l4.500 4.500" />
        </symbol>
        <symbol id="env" viewBox="0 0 24 24">
          <path d="M3.5 6.500h17v3.500a2 2 0 0 0 0 4v3.500h-17v-3.500a2 2 0 0 0 0-4zM14 7v10" />
        </symbol>
        <symbol id="chat" viewBox="0 0 24 24">
          <path d="M4 5h16v11.500h-9L6.500 20v-3.500H4z" />
        </symbol>
        <symbol id="user" viewBox="0 0 24 24">
          <circle cx="12" cy="8.500" r="4" />
          <path d="M4.500 20.500c1-4.500 4-6 7.500-6s6.500 1.500 7.500 6" />
        </symbol>
        <symbol id="cam" viewBox="0 0 24 24">
          <path d="M3.500 8h4l1.500-2.500h6L16.500 8h4v11h-17z" />
          <circle cx="12" cy="13" r="3.500" />
        </symbol>
        <symbol id="flag" viewBox="0 0 24 24">
          <path d="M4 8l8-4 8 4-8 4zM4 12l8 4 8-4M4 16l8 4 8-4" />
        </symbol>
        <symbol id="plus" viewBox="0 0 24 24">
          <path d="M12 5v14M5 12h14" />
        </symbol>
        <symbol id="tick" viewBox="0 0 24 24">
          <path d="M4.500 12.500l5 5 10-11" />
        </symbol>
        <symbol id="warn" viewBox="0 0 24 24">
          <path d="M12 5v8.500M12 18v.500" />
        </symbol>
        <symbol id="desk" viewBox="0 0 24 24">
          <path d="M5 4h14v16H5zM8.500 12l2.500 2.500 4.500-5" />
        </symbol>
        <symbol id="bars" viewBox="0 0 24 24">
          <path d="M5 20V11M12 20V4M19 20v-6" />
        </symbol>
        <symbol id="hist" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7.500V12l3 2" />
        </symbol>
        <symbol id="pin" viewBox="0 0 24 24">
          <path d="M12 21c5-6 7-9 7-12a7 7 0 0 0-14 0c0 3 2 6 7 12z" />
          <circle cx="12" cy="9" r="2.500" />
        </symbol>
        <symbol id="out" viewBox="0 0 24 24">
          <path d="M10 4H5v16h5M14 8l5 4-5 4M19 12H9" />
        </symbol>
        <symbol id="save" viewBox="0 0 24 24">
          <path d="M6.500 4h11v16L12 16l-5.500 4z" />
        </symbol>
        <symbol id="back" viewBox="0 0 24 24">
          <path d="M9 5l7 7-7 7" />
        </symbol>
        <symbol id="phone" viewBox="0 0 24 24">
          <path d="M7 3.500h10v17H7zM11 17.500h2" />
        </symbol>
        <symbol id="mail" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="3.500" />
          <path d="M15.500 8.500v4.500a2.500 2.500 0 0 0 5 0v-1a8.500 8.500 0 1 0-3.500 6.900" />
        </symbol>
        <symbol id="lock" viewBox="0 0 24 24">
          <path d="M5.500 10.500h13v9.500h-13zM8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" />
        </symbol>
        <symbol id="eye" viewBox="0 0 24 24">
          <path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" />
          <circle cx="12" cy="12" r="3" />
        </symbol>
        <symbol id="hide" viewBox="0 0 24 24">
          <path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM4 20L20 4" />
        </symbol>
        <symbol id="shop" viewBox="0 0 24 24">
          <path d="M5 11v9h14v-9M3.500 8l2-4h13l2 4c0 4-5.500 4-5.700 0-.2 4-5.400 4-5.600 0C9 12 3.500 12 3.500 8zM10 20v-5h4v5" />
        </symbol>
        <symbol id="dot" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="5" />
        </symbol>
        <symbol id="sun" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" />
        </symbol>
        <symbol id="moon" viewBox="0 0 24 24">
          <path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z" />
        </symbol>
        <symbol id="date" viewBox="0 0 24 24">
          <path d="M4.500 6h15v14h-15zM4.500 10.500h15M8.500 3.500V7M15.500 3.500V7M12 13v4M10 15h4" />
        </symbol>
        <symbol id="down" viewBox="0 0 24 24">
          <path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14" />
        </symbol>
        <symbol id="grid" viewBox="0 0 24 24">
          <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
        </symbol>
        <symbol id="users" viewBox="0 0 24 24">
          <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.100.800 3.500 2.700 3.500 5.500" />
        </symbol>
        <symbol id="shield" viewBox="0 0 24 24">
          <path d="M12 3l8 3v5.500c0 5-3.400 8.300-8 9.500-4.600-1.200-8-4.500-8-9.500V6zM8.500 12l2.500 2.500 4.500-4.800" />
        </symbol>
        <symbol id="funnel" viewBox="0 0 24 24">
          <path d="M4 5h16l-6 7.500V19l-4-2v-4.500z" />
        </symbol>
        <symbol id="send" viewBox="0 0 24 24">
          <path d="M4 12l16-8-5 16-3.500-6.500zM11.500 13.500L20 4" />
        </symbol>
        <symbol id="go" viewBox="0 0 24 24">
          <path d="M14.500 6l-6 6 6 6" />
        </symbol>
        <symbol id="key" viewBox="0 0 24 24">
          <path d="M14.500 13.500a4.500 4.500 0 1 0-4.200-3L3 17.800V21h3.200v-2.200h2.200v-2.200h2.200l1.300-1.300M16 8.500h.010" />
        </symbol>
        <symbol id="swap" viewBox="0 0 24 24">
          <path d="M4 8h13l-3.500-3.500M20 16H7l3.500 3.500" />
        </symbol>
        <symbol id="db" viewBox="0 0 24 24">
          <path d="M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3zM4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3" />
        </symbol>
        <symbol id="alert" viewBox="0 0 24 24">
          <path d="M12 4l9 16H3zM12 10v4.500M12 17v.500" />
        </symbol>
        <symbol id="copy" viewBox="0 0 24 24">
        <path d="M9 9h10v11H9zM15 9V4H5v11h4" />
      </symbol>
      <symbol id="qr" viewBox="0 0 24 24">
          <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM17.500 17.500H20V20h-2.500zM14 20h.500M20 14v.500" />
        </symbol>
        <symbol id="close" viewBox="0 0 24 24">
          <path d="M6 6l12 12M18 6L6 18" />
        </symbol>
        <symbol id="mic" viewBox="0 0 24 24">
          <path d="M12 3.500a3 3 0 0 1 3 3V12a3 3 0 0 1-6 0V6.500a3 3 0 0 1 3-3zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" />
        </symbol>
        <symbol id="play" viewBox="0 0 24 24">
          <path d="M8 5.500v13l10.500-6.500z" fill="currentColor" />
        </symbol>
        <symbol id="pause" viewBox="0 0 24 24">
          <path d="M8.500 6v12M15.500 6v12" strokeWidth="3" />
        </symbol>
        <symbol id="chain" viewBox="0 0 24 24">
          <path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1" />
        </symbol>
        <symbol id="dish" viewBox="0 0 24 24">
          <path d="M4 17a8 8 0 0 1 16 0zM2.500 19.500h19M12 9V7.500M11 7.500h2" />
        </symbol>
        <symbol id="cup" viewBox="0 0 24 24">
          <path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16M8.500 3.500v2.500M12 3.500v2.500" />
        </symbol>
        <symbol id="spark" viewBox="0 0 24 24">
          <path d="M12 3.500l1.800 5.200L19 10.500l-5.200 1.800L12 17.500l-1.800-5.200L5 10.500l5.200-1.800zM18.500 16.500v4M16.500 18.500h4" />
        </symbol>
        <symbol id="bed" viewBox="0 0 24 24">
          <path d="M3.500 18.500V6M3.500 15h17v3.500M20.500 15v-2.500a3 3 0 0 0-3-3H10V15M7 12a1.700 1.700 0 1 0 0-3.400A1.700 1.700 0 0 0 7 12z" />
        </symbol>
        <symbol id="sun2" viewBox="0 0 24 24">
          <path d="M12 21c4-3 7-5.500 7-9.500A4 4 0 0 0 12 9a4 4 0 0 0-7 2.500C5 15.500 8 18 12 21z" />
        </symbol>
        <symbol id="sport" viewBox="0 0 24 24">
          <path d="M3 9.500v5M6 7v10M18 7v10M21 9.500v5M6 12h12" />
        </symbol>
        <symbol id="kids" viewBox="0 0 24 24">
          <path d="M8 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM16.500 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM3.500 19.500c0-4 1.700-6.500 4.500-6.500s4.500 2.500 4.500 6.500M13.800 15.200c.7-.8 1.600-1.200 2.700-1.200 2.400 0 4 2 4 5.500" />
        </symbol>
        <symbol id="art" viewBox="0 0 24 24">
          <path d="M12 4a8 8 0 1 0 0 16c1.500 0 2-1 1.600-2-.6-1.600.4-2.700 2-2.700H18a2.500 2.500 0 0 0 2.500-2.600C20.300 7.600 16.500 4 12 4zM8 11v.010M11 8v.010M15 8.500v.010" />
        </symbol>
        <symbol id="music" viewBox="0 0 24 24">
          <path d="M9 17.500V6l10-2v11.500M9 17.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 15.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z" />
        </symbol>
        <symbol id="heart" viewBox="0 0 24 24">
          <path d="M12 20c-5-3.300-8-6.200-8-10a4.300 4.300 0 0 1 8-2.200A4.300 4.300 0 0 1 20 10c0 3.800-3 6.700-8 10z" />
        </symbol>
        <symbol id="share" viewBox="0 0 24 24">
          <path d="M17 8a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM7 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM17 21a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9.200 10.700l5.600-3.700M9.200 13.300l5.600 3.700" />
        </symbol>
        <symbol id="clock" viewBox="0 0 24 24">
          <path d="M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM12 7.500V12l3 2" />
        </symbol>
        <symbol id="gift" viewBox="0 0 24 24">
          <path d="M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500S10.500 3.500 8.300 4c-2 .5-1.600 3.500 3.700 3.500zM12 7.500s1.500-4 3.700-3.500c2 .5 1.600 3.500-3.700 3.500z" />
        </symbol>
        <symbol id="face" viewBox="0 0 24 24">
          <path d="M4 8V5.500A1.500 1.500 0 0 1 5.500 4H8M16 4h2.500A1.500 1.500 0 0 1 20 5.500V8M20 16v2.500a1.500 1.500 0 0 1-1.500 1.500H16M8 20H5.500A1.500 1.500 0 0 1 4 18.500V16M9 9.500v1M15 9.500v1M12 9.500v3.200h-1M9 15.500c1.700 1.300 4.300 1.300 6 0" />
        </symbol>
        <symbol id="fold" viewBox="0 0 24 24">
          <path d="M6.500 9.500L12 15l5.500-5.500" />
        </symbol>
      </defs>
    </svg>
  );
}
