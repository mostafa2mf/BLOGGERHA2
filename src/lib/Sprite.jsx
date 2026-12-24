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
      </defs>
    </svg>
  );
}
