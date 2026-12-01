
<!DOCTYPE html>
<html lang="en">

<head>
    <!--
        DOCUMENT METADATA

        <!DOCTYPE html>
        - Declares that this document uses HTML5.

        <html lang="en">
        - Defines the root element of the HTML document.
        - lang="en" tells the browser and screen readers
          that the page content is written in English.

        <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
        - Defines the character encoding.
        - UTF-8 supports English, Arabic, and most international characters.

        <title>
        - Defines the title displayed in the browser tab.
    -->

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>LUMÉRA | Admin</title>

    <style>

        /*
        ============================================
        CSS – DASHBOARD STATISTICS GRID
        ============================================

        CSS is responsible for the visual appearance
        and layout of HTML elements.

        .stats-grid selects any HTML element whose class
        attribute is "stats-grid".

        display: grid;
        - Activates CSS Grid Layout.
        - Allows us to arrange dashboard cards in rows and columns.

        grid-template-columns:
        repeat(auto-fit, minmax(150px, 1fr));

        - repeat() repeats a column definition.
        - auto-fit automatically creates as many columns
          as can fit inside the available container width.
        - minmax(150px, 1fr) means:
            Minimum column width = 150px.
            Maximum column width = 1fr (an equal share
            of the available space).
        - This makes the dashboard responsive.

        gap: 1rem;
        - Adds spacing between grid items.
        - 1rem is normally equal to 16px.

        margin: 1rem 0;
        - Adds vertical spacing around the grid.
        - 1rem top and bottom, 0 left and right.
        */

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 1rem;
            margin: 1rem 0;
        }

        /*
        .stats-grid article
        - Selects every <article> element inside .stats-grid.

        padding: 1rem;
        - Adds internal spacing between the card content
          and its border.

        border:
        - Adds a 1px solid border.
        - #e8dce2 is the border color.

        border-radius: 1rem;
        - Makes the card corners rounded.

        background:
        - Sets a light pink background color.
        */

        .stats-grid article {
            padding: 1rem;
            border: 1px solid #e8dce2;
            border-radius: 1rem;
            background: #faf4f7;
        }

        /*
        .stats-grid h2
        - Styles the heading inside each dashboard card.

        margin: 0 0 .5rem;
        - Removes the default margin from all sides,
          then adds .5rem below the heading.

        font-size: 1rem;
        - Sets the heading font size.
        */

        .stats-grid h2 {
            margin: 0 0 .5rem;
            font-size: 1rem;
        }

        /*
        .stats-grid strong
        - Styles the numerical value inside each card.

        font-size: 1.75rem;
        - Makes the statistics numbers larger
          than the card headings.
        */

        .stats-grid strong {
            font-size: 1.75rem;
        }

        :root {
            color-scheme: light;
            --ink: #30253a;
            --muted: #675a70;
            --accent: #67456f;
            --line: #eaddE9;
            --card: #fff;
        }
        * { box-sizing: border-box; }
        [hidden] { display: none !important; }
        body { margin: 0; background: #fbf8fc; color: var(--ink); font: 15px/1.5 system-ui, sans-serif; }
        h1, h2 { font-family: Georgia, serif; line-height: 1.15; }
        .admin-header { background: #35263d; color: white; }
        .admin-header-inner, .admin-main { width: min(1160px, calc(100% - 2.5rem)); margin: auto; }
        .admin-header-inner { min-height: 70px; display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
        .admin-brand { font: 600 23px Georgia, serif; letter-spacing: .02em; }
        .admin-main { padding: clamp(1.5rem, 5vw, 4rem) 0; }
        .admin-login-title { width: min(100%, 420px); margin: 2rem auto 1rem; font-size: 2.2rem; }
        #admin-login-form, .panel { background: var(--card); border: 1px solid var(--line); border-radius: 1.15rem; padding: clamp(1rem, 3vw, 1.65rem); }
        #admin-login-form { display: grid; gap: .6rem; max-width: 420px; margin: auto; }
        #admin-login-form input { width: 100%; padding: .7rem; border: 1px solid var(--line); border-radius: .65rem; font: inherit; margin-bottom: .4rem; }
        button { font: inherit; cursor: pointer; padding: .58rem .95rem; border: 1px solid var(--line); border-radius: .65rem; background: white; color: var(--ink); }
        button:disabled { opacity: .6; cursor: wait; }
        button:focus-visible, a:focus-visible { outline: 2px solid #9874a3; outline-offset: 3px; }
        #admin-login-form button { margin-top: .45rem; background: var(--accent); border-color: var(--accent); color: white; }
        #admin-logout { background: transparent; color: white; border-color: #8f7896; }
        #login-message { color: var(--muted); margin: .75rem 0; }
        #login-message:empty { display: none; }
        .dashboard-title { font-size: clamp(2rem, 5vw, 3rem); margin: 0 0 .4rem; }
        .dashboard-heading { display: flex; align-items: end; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
        .dashboard-heading p, .panel p { color: var(--muted); }
        .dashboard-heading p { margin: 0; }
        .dashboard-heading a { color: var(--accent); }
        .stats-grid { grid-template-columns: repeat(auto-fit, minmax(min(155px, 100%), 1fr)); margin: 1.5rem 0; }
        .stats-grid article { border-color: var(--line); background: white; border-top: 3px solid #c1a5c9; }
        .stats-grid h2 { color: var(--muted); font: 500 .83rem/1.4 system-ui, sans-serif; }
        .stats-grid strong { color: var(--ink); font: 500 2rem Georgia, serif; }
        .dashboard-panels { display: grid; gap: 1rem; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); align-items: start; }
        .dashboard-panels:has(#admin-ratings[hidden]) { grid-template-columns: minmax(0, 1fr); }
        .panel h2 { margin: 0; font-size: 1.35rem; }
        .panel-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: .75rem; }
        .rating-score { font: 500 2.4rem Georgia, serif; color: var(--accent); }
        .rating-row { display: grid; grid-template-columns: 33px 1fr 3ch; align-items: center; gap: .7rem; margin: .75rem 0; font-variant-numeric: tabular-nums; }
        .rating-row meter { width: 100%; height: .8rem; accent-color: var(--accent); }
        .rating-row meter::-webkit-meter-optimum-value { background: #916b9d; border-radius: 1rem; }
        .rating-row meter::-webkit-meter-bar { background: #f1e8f3; border-color: transparent; }
        #feedback-list { margin: 0 0 1rem; padding: 0; list-style: none; }
        #feedback-list li { padding: .8rem 0; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
        #feedback-list p { margin: .35rem 0 0; white-space: pre-wrap; }
        @media (max-width: 680px) { .dashboard-panels { grid-template-columns: 1fr; } }
        .admin-shell { max-width: 1360px; margin: 0 auto; padding: 0 1.25rem; }
        .admin-shell.with-sidebar { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 1.5rem; align-items: start; }
        .admin-shell.with-sidebar .admin-main { width: 100%; }
        .admin-sidebar { position: sticky; top: 1.25rem; margin-top: clamp(1.5rem, 5vw, 4rem); padding: .65rem; }
        .admin-sidebar a { display: block; padding: .75rem .85rem; border-radius: .65rem; color: var(--ink); text-decoration: none; }
        .admin-sidebar a:hover, .admin-sidebar a[aria-current="location"] { background: #f1e8f3; color: var(--accent); }
        #admin-stats, #admin-ratings, #admin-feedback { scroll-margin-top: 1rem; }
        @media (max-width: 760px) {
            .admin-shell.with-sidebar { grid-template-columns: minmax(0, 1fr); gap: 0; }
            .admin-sidebar { position: static; display: flex; flex-wrap: wrap; margin-top: 1rem; }
        }
        body { background: #f7f3f7; }
        .admin-header { background: white; color: #392637; border-bottom: 1px solid var(--line); }
        .admin-header-inner { width: auto; margin: 0; padding: 0 clamp(1rem, 4vw, 3rem); }
        .admin-brand small { margin-inline-start: .5rem; font: 500 .72rem system-ui; color: var(--muted); }
        #admin-logout { color: var(--ink); border-color: var(--line); }
        .admin-shell.with-sidebar { max-width: none; padding: 0; gap: 0; grid-template-columns: 230px minmax(0, 1fr); }
        .admin-shell.with-sidebar .admin-main { padding: clamp(1rem, 4vw, 3rem); max-width: 1500px; }
        .admin-sidebar { top: 0; margin: 0; min-height: calc(100dvh - 70px); border: 0; border-radius: 0; padding: 1rem; background: linear-gradient(155deg, #38273e, #563b66); }
        .sidebar-identity { padding: 1rem .85rem 1.55rem; color: #f1cddd; font: 600 1.25rem Georgia, serif; }
        .admin-sidebar a { color: #f2e5f4; margin-bottom: .35rem; }
        .admin-sidebar a:hover, .admin-sidebar a[aria-current="location"] { background: #ffffff20; color: white; }
        .admin-sidebar a[aria-current="location"] { box-shadow: inset 3px 0 #dfa4c9; }
        .stats-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .stats-grid article, .panel:not(.admin-sidebar) { box-shadow: 0 8px 25px #39263708; }
        .stats-grid article:nth-child(3n + 2) { border-top-color: #d59ab3; }
        .stats-grid article:nth-child(3n + 3) { border-top-color: #a8a5ce; }
        .activity-panel { margin-bottom: 1rem; }
        .activity-panel .panel-heading span, .activity-axis, .activity-panel details { color: var(--muted); font-size: .8rem; }
        .activity-bars { display: grid; grid-template-columns: repeat(var(--days), minmax(0, 1fr)); align-items: end; gap: clamp(3px, 1vw, 13px); height: 12rem; margin-top: 1.25rem; background: repeating-linear-gradient(to top, var(--line) 0 1px, transparent 1px 25%); }
        .activity-bar { height: var(--height); min-height: 2px; border-radius: .4rem .4rem 0 0; background: linear-gradient(#92699e, #d9bddf); }
        .activity-bar:hover { background: #a95880; }
        .activity-axis { display: flex; justify-content: space-between; padding-top: .5rem; }
        .activity-panel details { margin-top: .85rem; }
        .activity-panel summary { cursor: pointer; }
        #activity-data { columns: 2; }
        @media (max-width: 900px) { .dashboard-panels { grid-template-columns: 1fr; } }
        @media (max-width: 760px) {
            .admin-shell.with-sidebar { grid-template-columns: minmax(0, 1fr); }
            .admin-sidebar { position: static; min-height: auto; padding: .5rem; gap: .3rem; }
            .admin-sidebar a { margin: 0; font-size: .85rem; }
            .sidebar-identity { display: none; }
        }
        @media (max-width: 480px) { .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        .feedback-control { display: inline-flex; flex-wrap: wrap; align-items: center; gap: .45rem; font-size: .85rem; }
        .feedback-control select { font: inherit; color: var(--ink); background: white; border: 1px solid var(--line); border-radius: .55rem; padding: .45rem; }
        .feedback-status-control { margin-top: .6rem; }
        .admin-pagination { display: flex; gap: .5rem; margin-top: 1rem; }
        .feedback-save-result { color: var(--muted); }
        #admin-customers { display: grid; gap: 1.35rem; padding: 0; margin: 0; border: 0; background: transparent; box-shadow: none; }
        .customer-hero { padding: .25rem 0 1rem; border-bottom: 1px solid var(--line); }
        .customer-hero h1 { font-size: clamp(2rem, 4vw, 3rem); font-weight: 400; margin: 0; }
        #admin-customers .customer-hero p { color: var(--muted); margin: .35rem 0 0; }
        .customer-metrics { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: .85rem; perspective: 850px; }
        .customer-metric { padding: 1.15rem; border: 1px solid var(--line); border-radius: 1.15rem; background: linear-gradient(140deg,#fff,#fbf2f8); transition: transform .2s, box-shadow .2s; }
        .customer-metric strong { display: block; color: var(--accent); font: 400 2rem Georgia,serif; margin-top: .2rem; }
        .customer-metric span { font-size: .8rem; color: var(--muted); }
        @media (hover:hover) and (prefers-reduced-motion:no-preference) {
            .customer-metric:hover { transform: translateY(-2px); box-shadow: 0 6px 18px #50304412; }
        }
        .customer-table-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: .85rem; }
        .customer-table { border-collapse: collapse; width: 100%; text-align: start; }
        .customer-table th, .customer-table td { text-align: start; padding: .85rem; white-space: nowrap; }
        .customer-table th { background: #f7eef5; color: var(--accent); font-size: .8rem; }
        .customer-table td { border-top: 1px solid var(--line); }
        .customer-table td:first-child { font-family: ui-monospace,monospace; }
        .customer-table tbody tr:hover { background: #fcf6fa; }
        .customer-panel-heading { display: flex; gap: .75rem; flex-wrap: wrap; align-items: center; justify-content: space-between; }
        #customer-refresh:hover { background: #f7eef5; }
        @media (max-width: 560px) {
            .customer-metrics { gap: .4rem; }
            .customer-metric { padding: .65rem; }
            .customer-metric strong { font-size: 1.45rem; }
        }
        .customer-map-wrap { margin-top: 1rem; overflow: hidden; border: 1px solid var(--line); border-radius: 1rem; background: #fcf8fc; }
        #customer-world-map { display: block; width: 100%; height: auto; }
        #customer-world-map path { stroke: #fff; stroke-width: .55; fill-rule: evenodd; }
        #customer-world-map path[tabindex] { cursor: pointer; }
        #customer-world-map path[tabindex]:hover, #customer-world-map path[tabindex]:focus { stroke: #43223d; stroke-width: 1.25; outline: none; }
        .customer-metric { display: flex; justify-content: space-between; align-items: center; gap: .4rem; min-width: 0; }
        .customer-metric-icon { width: clamp(1.15rem, 3vw, 1.6rem); flex: none; color: #75485d; box-sizing: content-box; padding: .5rem; border-radius: .7rem; background: transparent; }
        .customer-map-wrap { position: relative; }
        .customer-map-controls { display: flex; gap: .35rem; padding: .6rem; justify-content: flex-end; }
        .customer-map-controls button { min-width: 2.25rem; padding: .35rem .55rem; }
        #customer-world-map[data-zoomed] { cursor: grab; touch-action: none; }
        #customer-world-map[data-dragging], #customer-world-map[data-dragging] path { cursor: grabbing; }
        @media (max-width: 440px) { .customer-metric-icon { padding: .25rem; } .customer-metrics { grid-template-columns: 1fr; } }
        .country-chart { margin-top: 1.5rem; }
        .country-chart h3 { margin: 0 0 .5rem; font-size: 1rem; }
        .country-chart-scroll { overflow-x: auto; }
        .country-chart-legend { display: flex; flex-wrap: wrap; gap: .5rem 1.2rem; color: var(--muted); font-size: .8rem; }
        .country-chart-legend span::before { content: ''; display: inline-block; width: .65rem; height: .65rem; border-radius: 2px; margin-inline-end: .35rem; background: var(--series); }
        .country-chart-profiles { --series: #b87594; }
        .country-chart-analyses { --series: #67456f; }
        .country-list { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(7rem,1fr); list-style: none; padding: 0; margin: 1.5rem 0 0; gap: .45rem; }
        .country-list li { min-width: 0; text-align: center; font-size: .78rem; }
        .country-chart-columns { display: flex; justify-content: center; align-items: end; gap: .35rem; height: 9rem; border-bottom: 1px solid var(--line); background: repeating-linear-gradient(to top, transparent 0 calc(25% - 1px), #eadde95c calc(25% - 1px) 25%); }
        .country-chart-column { position: relative; height: var(--height); width: clamp(1rem, 35%, 2rem); border-radius: .3rem .3rem 0 0; background: var(--series); }
        .country-chart-column span { position: absolute; inset: auto 0 calc(100% + .2rem); color: var(--ink); font-weight: 600; }
        .country-chart-name { display: block; padding: .5rem .2rem; overflow-wrap: anywhere; }
        #admin-feedback[data-mode="feedback"] { background: transparent; border: 0; padding: 0; box-shadow: none; }
        #admin-feedback[data-mode="feedback"] .panel-heading { padding: .25rem 0 1rem; border-bottom: 1px solid var(--line); }
        #admin-feedback[data-mode="feedback"] h2 { font: 400 clamp(2rem,4vw,3rem)/1.15 Georgia,serif; margin-inline-end: auto; }
        #admin-feedback[data-mode="feedback"] #feedback-status { font-size: .85rem; }
        #admin-feedback[data-mode="feedback"] #feedback-list { display: grid; gap: .75rem; }
        #admin-feedback[data-mode="feedback"] #feedback-list li { padding: clamp(.85rem, 2vw, 1.25rem); border: 1px solid var(--line); border-radius: 1rem; background: linear-gradient(135deg,#fff,#fcf5fa); }
        .feedback-entry-header { display: flex; align-items: flex-start; gap: .65rem; }
        .feedback-entry-header strong { display: block; font-size: 1rem; }
        .feedback-entry-meta { display: block; font-size: .76rem; color: var(--muted); }
        .feedback-entry-icon { width: 1.3rem; height: 1.3rem; flex: none; color: #75485d; margin-top: .1rem; }
        [data-feedback-type="suggestion"] .feedback-entry-icon { color: #965571; }
        #admin-feedback[data-mode="feedback"] .feedback-status-control { display: flex; margin-top: .85rem; padding-top: .7rem; border-top: 1px solid var(--line); }
        .feedback-insights { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 1rem; margin: 0 0 1.4rem; }
        .feedback-intro, .feedback-chart { border: 1px solid var(--line); border-radius: 1.25rem; padding: clamp(1rem, 3vw, 1.6rem); }
        .feedback-intro { background: linear-gradient(125deg, #f2e3f0, #fdf5f5); display: grid; grid-template-columns: minmax(0,1fr) minmax(75px,30%); align-items: center; gap: .75rem; }
        .feedback-intro h3 { margin: 0; font: 400 clamp(1.7rem, 3vw, 2.4rem)/1.1 Georgia,serif; }
        .feedback-intro p { margin: .5rem 0 0; }
        .feedback-illustration { width: 100%; max-width: 10rem; justify-self: end; }
        .feedback-chart { background: #fff; }
        .feedback-chart h3 { margin: 0 0 .9rem; font-size: .95rem; }
        .feedback-chart-body { display: flex; align-items: center; flex-wrap: wrap; gap: 1rem; }
        .feedback-donut { width: 6.25rem; aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; background: var(--segments, #efe6ee); }
        .feedback-donut strong { border-radius: 50%; width: 74%; aspect-ratio: 1; display: grid; place-items: center; background: #fff; font: 400 1.6rem Georgia,serif; }
        .feedback-chart-legend { flex: 1; min-width: 7.5rem; list-style: none; padding: 0; margin: 0; font-size: .78rem; display: grid; gap: .45rem; }
        .feedback-chart-legend li { display: grid; grid-template-columns: .55rem 1fr auto; gap: .45rem; align-items: center; }
        .feedback-chart-legend li::before { content: ''; width: .55rem; height: .55rem; border-radius: 50%; background: var(--status-color); }
        @media (max-width: 680px) { .feedback-insights { grid-template-columns: 1fr; } }
        #admin-feedback[data-mode="feedback"] #feedback-list li { border-inline-start: 4px solid #bb819d; background: linear-gradient(110deg,#f9eaf2,#fff 66%); }
        #admin-feedback[data-mode="feedback"] #feedback-list li[data-feedback-type="bug"] { border-inline-start-color: #b190cb; background: linear-gradient(110deg,#f1e9f8,#fff 66%); }
        #admin-feedback[data-mode="feedback"] #feedback-list li p { margin: .65rem 0 0; }
        .feedback-entry-meta { margin-top: .15rem; }
        .feedback-status-buttons { display: flex; flex-wrap: wrap; gap: .4rem; }
        .feedback-status-buttons button { --status-ink: #75405e; --status-bg: #f6e1eb; --status-border: #e9cadb; display: inline-flex; align-items: center; gap: .4rem; padding: .4rem .75rem; border: 1px solid var(--status-border); border-radius: 999px; background: #fff; color: var(--status-ink); font-size: .8rem; font-weight: 600; }
        .feedback-status-buttons button[data-status="in_progress"] { --status-ink: #60427e; --status-bg: #efe4fa; --status-border: #ddcaee; }
        .feedback-status-buttons button[data-status="resolved"] { --status-ink: #285f50; --status-bg: #e0f2e9; --status-border: #b8ded0; }
        .feedback-status-buttons button:hover, .feedback-status-buttons button[aria-pressed="true"] { background: var(--status-bg); }
        .feedback-status-buttons button[aria-pressed="true"] { border-color: var(--status-ink); }
        .feedback-status-buttons button:disabled { cursor: wait; }
        .feedback-status-symbol { width: .9rem; text-align: center; }
        #admin-feedback[data-mode="feedback"] #load-feedback { background: #68476d; color: #fff; border-color: #68476d; border-radius: 999px; }
        #admin-feedback[data-mode="feedback"] #load-feedback:hover { background: #543759; }
        #admin-feedback[data-mode="feedback"] .admin-pagination button { border-radius: 999px; color: #68476d; }
        #admin-feedback[data-mode="feedback"] .admin-pagination button:hover { background: #f4e7f1; }
        .dashboard-panels:has(#admin-feedback[data-mode="review"]) { grid-template-columns: minmax(0,1fr); }
        #admin-ratings { background: #fff; border: 1px solid var(--line); border-radius: 1.25rem; }
        .review-rating-layout { display: grid; grid-template-columns: minmax(9rem, .75fr) minmax(0, 2fr); gap: clamp(1rem, 4vw, 2.5rem); align-items: center; margin-top: 1rem; }
        .review-rating-summary { padding: 1rem; border-radius: .85rem; background: #faf3f8; }
        #admin-ratings .review-rating-summary p { margin: .2rem 0 0; font-size: .82rem; }
        .rating-summary-stars, .review-card-stars, #admin-ratings .rating-axis-star { color: #c68b16; }
        .rating-summary-stars, .review-card-stars { font-size: 1.4rem; letter-spacing: .06em; line-height: 1.25; }
        .rating-columns { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); gap: clamp(.25rem, 2vw, 1rem); margin: 0; padding: 0; list-style: none; }
        .rating-columns li { text-align: center; font-size: .8rem; color: var(--muted); }
        .rating-column-track { height: 6rem; display: flex; align-items: end; justify-content: center; border-bottom: 1px solid var(--line); background: repeating-linear-gradient(to top,transparent 0 calc(25% - 1px),#ede4ec calc(25% - 1px) 25%); }
        .rating-column-bar { width: min(58%,2.1rem); height: var(--height,0%); border-radius: .36rem .36rem 0 0; background: linear-gradient(#bd8cae,#7b567e); }
        .rating-column-count { display: block; font-weight: 650; color: var(--ink); }
        #admin-feedback[data-mode="review"] { border: 1px solid var(--line); }
        #admin-feedback[data-mode="review"] .panel-heading { align-items: end; gap: .7rem; }
        #admin-feedback[data-mode="review"] h2 { margin-inline-end: auto; align-self: center; }
        #admin-feedback[data-mode="review"] .panel-heading label { display: grid; gap: .25rem; font-size: .75rem; font-weight: 600; color: var(--muted); }
        #admin-feedback[data-mode="review"] .feedback-control select { min-height: 2.35rem; border-radius: .55rem; background: #fcf8fb; padding-inline: .6rem; }
        #admin-feedback[data-mode="review"] #load-feedback, #admin-feedback[data-mode="review"] .admin-pagination button { border-radius: .55rem; min-height: 2.35rem; padding: .35rem .8rem; font-size: .85rem; }
        #admin-feedback[data-mode="review"] .admin-pagination button:hover { background: #f6edf5; }
        #admin-feedback[data-mode="review"] #feedback-list li { padding: 1rem 1.15rem; background: #fff; border: 1px solid var(--line); border-radius: .85rem; }
        @media (max-width: 520px) { .review-rating-layout { grid-template-columns: minmax(0,1fr); } #admin-feedback[data-mode="review"] h2 { width: 100%; } }
        .review-tools-search { display: flex; align-items: center; gap: .35rem; }
        .review-tools-search input, #review-month { width: 100%; min-height: 2.35rem; border: 1px solid var(--line); border-radius: .55rem; background: #fcf8fb; font: inherit; color: var(--ink); padding: .35rem .6rem; }
        .review-tools-search button, #load-feedback[data-review] { display: inline-grid; place-items: center; min-width: 2.35rem; min-height: 2.35rem; padding: .35rem; color: #68476d; }
        .review-tools-search button:hover, #load-feedback[data-review]:hover { background: #f6edf5; }
        .review-tool-icon { width: 1.1rem; height: 1.1rem; }
        #admin-feedback[data-mode="review"] #feedback-status { margin: 0; align-self: center; font-size: .82rem; }
        #admin-feedback[data-mode="review"] .admin-pagination { align-items: center; flex-wrap: wrap; }
        .review-filter-menu { position: relative; }
        .review-filter-menu summary { list-style: none; cursor: pointer; display: flex; align-items: center; gap: .4rem; min-height: 2.35rem; padding: .35rem .65rem; border: 1px solid var(--line); border-radius: .55rem; color: #68476d; font-size: .85rem; }
        .review-filter-menu summary::-webkit-details-marker { display: none; }
        .review-filter-menu summary:hover, .review-filter-menu[open] summary { background: #f6edf5; }
        .review-filter-menu summary:focus-visible { outline: 2px solid #9874a3; outline-offset: 3px; }
        .review-filter-fields { position: absolute; inset: calc(100% + .4rem) 0 auto auto; z-index: 2; width: 13rem; padding: .85rem; display: grid; gap: .65rem; border: 1px solid var(--line); border-radius: .75rem; background: #fff; box-shadow: 0 8px 24px #39263718; }
        #admin-feedback[data-mode="review"] .panel-heading { align-items: center; }
        .review-tools-search { width: min(13rem, 100%); }
        .review-tools-search input { min-width: 0; }
        @media (max-width: 420px) { .review-filter-fields { inset-inline: 0 auto; } }
        #admin-feedback[data-mode="review"] .panel-heading { gap: .6rem; padding-bottom: 1rem; border-bottom-color: #e8dce8; }
        #admin-feedback[data-mode="review"] #feedback-list { margin-top: 1rem; }
        #admin-feedback[data-mode="review"] h2 { color: #4b304b; }
        #admin-feedback[data-mode="review"] .review-filter-menu summary { color: #754c72; border-color: #e1d1e2; background: transparent; }
        #admin-feedback[data-mode="review"] .review-filter-menu[open] summary { border-color: #a580a5; }
        #admin-feedback[data-mode="review"] .review-tools-search input { border-color: #e1d1e2; background: #fbf7fa; }
        #admin-feedback[data-mode="review"] .review-tools-search button,
        #admin-feedback[data-mode="review"] #load-feedback[data-review] { background: transparent; border-color: transparent; color: #754c72; }
        #admin-feedback[data-mode="review"] .review-tools-search button:hover,
        #admin-feedback[data-mode="review"] #load-feedback[data-review]:hover { color: #432744; }
        .experience-comparison { margin-top: 1.25rem; padding-top: 1.15rem; border-top: 1px solid var(--line); }
        .experience-comparison h3 { margin: 0; color: #4b304b; font: 500 1.15rem Georgia, serif; }
        .experience-comparison p { margin: .35rem 0 .8rem; font-size: .8rem; }
        .experience-score-list { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,12rem),1fr)); gap: .75rem; }
        .experience-score-card { min-width: 0; padding: .95rem; border: 1px solid var(--line); border-radius: .85rem; background: #fcf7fb; }
        .experience-score-card:first-child { background: #fffbf0; border-color: #eadab1; }
        .experience-score-name { display: block; color: #4b304b; font-size: .85rem; font-weight: 600; overflow-wrap: anywhere; }
        .experience-card-stars { position: relative; display: inline-block; margin: .35rem 0; color: #c0aab9; font-size: 1.25rem; letter-spacing: .05em; white-space: nowrap; }
        .experience-card-stars::after { content: '★★★★★'; position: absolute; inset: 0 auto 0 0; width: var(--score); overflow: hidden; color: #b77c12; }
        .experience-score-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: .35rem .55rem; }
        .experience-score-meta strong { color: #754c72; font: 600 1.35rem Georgia,serif; }
        .experience-score-meta small { color: var(--muted); }
        .admin-shell.with-sidebar .admin-main { align-self: start; margin-block: 0; }
        #admin-ai-usage:not([hidden]) { display: grid; gap: 1.25rem; }
        #admin-ai-usage h2, #admin-ai-usage h3, #admin-ai-usage p { margin: 0; }
        #admin-ai-usage header { padding: 1.6rem; border-radius: 1.25rem; color: #432c44; background: linear-gradient(115deg,#eed9eb,#fbebed); }
        #admin-ai-usage header h2 { font-size: clamp(1.8rem, 4vw, 2.6rem); }
        #admin-ai-usage .ai-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%, 240px),1fr)); gap: 1rem; }
        #admin-ai-usage .ai-card { display: grid; align-content: start; gap: .8rem; border: 1px solid var(--border); border-radius: 1.125rem; padding: 1.25rem; }
        #admin-ai-usage .ai-premium { background: #f7edf5; }
        #admin-ai-usage label { display: grid; gap: .35rem; font-weight: 600; }
        #admin-ai-usage input, #admin-ai-usage select { width: 100%; padding: .65rem .8rem; border: 1px solid #d7bdd6; border-radius: .65rem; background: #fff; color: #432c44; font: inherit; }
        #admin-ai-usage button { width: fit-content; background: #563054; color: #fff; margin-top: 1rem; }
        #admin-ai-usage button:disabled { opacity: .55; }
        #admin-ai-usage .ai-description { color: var(--muted); }
        :root {
            --ink: #493349;
            --muted: #6e5e70;
            --accent: #493349;
            --line: #e7d7e2;
            --border: var(--line);
            --card: #fdfbfc;
            --rose-surface: #f3e7ef;
            --display-font: "Playfair Display", Georgia, serif;
            --body-font: "DM Sans", system-ui, sans-serif;
        }
        body { background: #f8f5f7; color: var(--ink); font-family: var(--body-font); }
        h1, h2, .admin-brand, .sidebar-identity, .stats-grid strong { font-family: var(--display-font); }
        .stats-grid h2 { font-family: var(--body-font); }
        .admin-header { background: #fcf9fb; border-bottom: 1px solid var(--line); color: var(--ink); }
        .admin-header-inner { max-width: 1540px; margin-inline: auto; min-height: 64px; }
        .admin-brand { display: inline-flex; gap: .55rem; align-items: center; color: inherit; text-decoration: none; }
        .admin-brand small { border-inline-start: 1px solid var(--line); padding-inline-start: .65rem; margin-inline-start: .1rem; font-family: var(--body-font); }
        .brand-mark { display: inline-grid; place-items: center; flex-shrink: 0; width: 1.9rem; height: 1.9rem; color: #f2dce8; background: var(--ink); border-radius: .55rem; font: 1.25rem/1 var(--body-font); }
        .admin-sidebar { background: #fcf9fb; border-inline-end: 1px solid var(--line); min-height: calc(100dvh - 64px); }
        .sidebar-identity { color: var(--ink); padding-block: .75rem 1.25rem; }
        .admin-sidebar a { color: var(--ink); border-radius: 999px; }
        .admin-sidebar a:hover { background: var(--rose-surface); color: var(--ink); }
        .admin-sidebar a[aria-current="location"] { background: var(--ink); color: white; box-shadow: none; }
        .panel:not(.admin-sidebar), .stats-grid article { border-radius: 1.35rem; box-shadow: none; }
        #admin-logout { border-radius: 999px; }
        .admin-access { width: min(100%, 435px); margin: clamp(1rem, 5vh, 4rem) auto; padding: clamp(1.35rem, 5vw, 2.5rem); border: 1px solid var(--line); border-radius: 1.65rem; background: var(--card); box-shadow: 0 12px 36px #3926370a; }
        .admin-access:has(#admin-login-form[hidden]) { display: none; }
        .access-heading { text-align: center; margin-bottom: 1.55rem; }
        .access-heading .brand-mark { width: 2.7rem; height: 2.7rem; border-radius: .8rem; font-size: 1.65rem; }
        .admin-login-title { margin: .8rem 0 .45rem; font-size: clamp(1.95rem, 5vw, 2.55rem); font-weight: 500; }
        .access-heading p { margin: 0; color: var(--muted); }
        #admin-login-form { padding: 0; border: 0; background: transparent; gap: .45rem; }
        #admin-login-form label { font-weight: 600; font-size: .9rem; }
        #admin-login-form input { min-height: 46px; background: #fff; color: var(--ink); border-radius: .85rem; margin-bottom: .55rem; padding: .7rem .85rem; }
        #admin-login-form input:focus-visible { outline: 2px solid #926a8e; outline-offset: 2px; }
        .password-field { position: relative; }
        #admin-login-form #password { padding-inline-end: 3rem; }
        #admin-login-form #toggle-admin-password { position: absolute; inset-inline-end: .2rem; top: 0; display: grid; place-items: center; width: 42px; height: 46px; padding: 0; margin: 0; border: 0; background: transparent; color: var(--muted); }
        #toggle-admin-password svg { width: 19px; height: 19px; }
        #toggle-admin-password[aria-pressed="false"] .eye-slash { display: none; }
        #admin-login-form .admin-sign-in { display: flex; align-items: center; justify-content: center; gap: .55rem; min-height: 46px; border-radius: 999px; font-weight: 600; }
        #admin-login-form .admin-sign-in:hover:not(:disabled) { background: #624660; }
        #login-message { text-align: center; margin: 1rem 0 0; }
        #admin-ai-usage header { color: var(--ink); background: var(--rose-surface); }
        #admin-ai-usage button { border-radius: 999px; }
        @media (max-width: 760px) {
            .admin-sidebar { min-height: auto; border-inline-end: 0; border-bottom: 1px solid var(--line); }
        }
        .overview-activity-table { margin-top: .75rem; }
        .overview-activity-table th, .overview-activity-table td { padding: .85rem .75rem; }
        .overview-activity-table td:nth-child(2), .overview-activity-table td:last-child { white-space: nowrap; font-variant-numeric: tabular-nums; }
        .overview-activity-table td:first-child { font-weight: 600; }
        #overview-plans { grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr)); gap: .8rem; margin-bottom: .25rem; }
        #overview-plans article { padding: 1rem 1.15rem; background: var(--card); border: 1px solid var(--line); }
        #overview-plans h3 { margin: 0 0 .5rem; overflow-wrap: anywhere; font-size: .9rem; font-weight: 600; }
        #overview-plans progress { display: block; width: 100%; height: .35rem; margin-top: .65rem; accent-color: var(--accent); }
        #overview-refresh { border-radius: 999px; }
        .overview-activity-table tbody tr:nth-child(odd) { background: color-mix(in srgb, var(--rose-surface) 40%, transparent); }
        .overview-activity-table td:nth-child(2) code { padding: .25rem .4rem; border-radius: .35rem; background: var(--rose-surface); }
    </style>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&amp;family=Playfair+Display:wght@400;500;600&amp;display=swap">
</head>

<body>
    <header class="admin-header">
        <div class="admin-header-inner">
            <a href="/" class="admin-brand"><span class="brand-mark" aria-hidden="true">✦</span>LUMÉRA <small>Admin</small></a>
            <button id="admin-logout" type="button" hidden>Sign out</button>
        </div>
    </header>
    <div id="admin-shell" class="admin-shell">
        <nav id="admin-sidebar" class="admin-sidebar panel" aria-label="Admin navigation" hidden>
            <div class="sidebar-identity">✦ <strong>LUMÉRA</strong></div>
            <a href="/admin/login#admin-stats" aria-current="location">Overview</a>
            <a href="/admin/reviews">Reviews</a>
            <a href="/admin/feedback">Feedback inbox</a>
            <a href="/admin/customers">Customers</a>
            <a href="/admin/ai-usage">AI Usage</a>
        </nav>
        <main class="admin-main">

    <!--
    ============================================
    HTML BODY – VISIBLE PAGE CONTENT
    ============================================

    The <body>
    <header class="admin-header">
        <div class="admin-header-inner">
            <a href="/" class="admin-brand"><span class="brand-mark" aria-hidden="true">✦</span>LUMÉRA <small>Admin</small></a>
            <button id="admin-logout" type="button" hidden>Sign out</button>
        </div>
    </header>
    <main class="admin-main"> contains everything displayed
    inside the browser window.
    -->

    <!-- Main heading displayed at the top of the page. -->
            <section class="admin-access" aria-labelledby="admin-access-title">
                <div class="access-heading">
                    <span class="brand-mark" aria-hidden="true">✦</span>
                    <h1 id="admin-access-title" class="admin-login-title">Admin sign in</h1>
                    <p>Sign in to manage your LUMÉRA workspace.</p>
                </div>
                <form id="admin-login-form" method="POST">
                    <label for="email">Email address</label>
                    <input id="email" name="email" type="email" autocomplete="username" placeholder="you@example.com" required>
                    <label for="password">Password</label>
                    <div class="password-field">
                        <input id="password" name="password" type="password" autocomplete="current-password" required>
                        <button id="toggle-admin-password" type="button" aria-controls="password" aria-pressed="false" aria-label="Show password">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z"/>
                                <circle cx="12" cy="12" r="2.5"/>
                                <path class="eye-slash" d="m3 3 18 18"/>
                            </svg>
                        </button>
                    </div>
                    <button type="submit" class="admin-sign-in">Sign in <span aria-hidden="true">↗</span></button>
                </form>
                <p id="login-message" role="status"></p>
            </section>


    <!--
    ============================================
    3. ADMIN DASHBOARD STATISTICS
    ============================================

    <section>
    - Groups related content into a logical section.

    id="admin-stats"
    - Allows JavaScript to access the dashboard section.

    aria-label="Admin statistics"
    - Provides an accessible name for the section.

    hidden
    - Hides the entire dashboard when the page first loads.
    - JavaScript removes this hidden state after successful login.
    -->

    <section
        id="admin-stats"
        aria-label="Admin statistics"
        hidden
    >

        <div class="dashboard-heading">
            <div>
                <h1 class="dashboard-title">Analytics overview</h1>
                <p>Skin analysis, saved activity and customer feedback.</p>
            </div>

        </div>
        <!-- Container for the responsive statistics cards. -->
        <div class="stats-grid">

            <!--
            CARD 1: SKIN PROFILES

            <article>
            - Represents an independent piece of content.

            <h2>
            - Displays the card title.

            <strong>
            - Displays the numerical statistic.

            data-stat="profilesCount"
            - Custom HTML data attribute.
            - JavaScript reads this attribute to identify
              which property from the Laravel JSON response
              belongs inside this element.
            -->

            <article>
                <h2>Skin Profiles</h2>
                <strong data-stat="profilesCount"></strong>
            </article>


            <!-- CARD 2: SKIN ANALYSES

            data-stat="analysesCount"
            - Matches the "analysesCount" key returned by Laravel.
            -->

            <article>
                <h2>Skin Analyses</h2>
                <strong data-stat="analysesCount"></strong>
            </article>


            <!-- CARD 3: SAVED PRODUCTS

            data-stat="productsCount"
            - Matches the "productsCount" JSON property.
            -->

            <article>
                <h2>Saved Products</h2>
                <strong data-stat="productsCount"></strong>
            </article>


            <!-- CARD 4: MONTHLY AI USAGE

            data-stat="aiActionsThisMonth"
            - Matches the monthly AI usage statistic
              returned by AdminOverviewController.
            -->

            <article>
                <h2>AI Actions This Month</h2>
                <strong data-stat="aiActionsThisMonth"></strong>
            </article>


            <!-- CARD 5: SAVED MAKEUP LOOKS

            data-stat="looksCount"
            - Matches the "looksCount" property returned by Laravel.
            -->

            <article>
                <h2>Saved Looks</h2>
                <strong data-stat="looksCount"></strong>
            </article>
            <article><h2>Feedback received</h2><strong data-stat="feedbackCount"></strong></article>
        </div>
        <section class="panel activity-panel" aria-labelledby="plan-counts-title">
            <div class="panel-heading">
                <h2 id="plan-counts-title">Accounts by plan</h2>
                <button type="button" id="overview-refresh">Refresh overview</button>
            </div>
            <p>Counts accounts with activity or membership records in LUMÉRA.</p>
            <div id="overview-plans" class="stats-grid"></div>
            <p id="overview-status" role="status"></p>
        </section>
        <section class="panel activity-panel" aria-labelledby="recent-user-activity">
            <h2 id="recent-user-activity">Recent saved activity</h2>
            <p><strong data-stat="routinesCount"></strong> saved routines · <strong data-stat="remindersCount"></strong> accounts with reminder settings</p>
            <p id="overview-activity-empty" hidden>No saved activity yet.</p>
            <div id="overview-activity-table" class="customer-table-wrap" tabindex="0" role="region" aria-labelledby="recent-user-activity">
                <table class="customer-table overview-activity-table">
                    <thead><tr><th scope="col">Activity</th><th scope="col">Customer reference</th><th scope="col">Local time</th></tr></thead>
                    <tbody id="overview-activity"></tbody>
                </table>
            </div>
        </section>
        <section class="panel activity-panel" aria-labelledby="activity-title">
            <div class="panel-heading"><h2 id="activity-title">Skin analysis activity</h2><span>Last 14 days · UTC</span></div>
            <div id="activity-chart"></div>
            <details><summary>Daily breakdown</summary><ul id="activity-data"></ul></details>
        </section>
    </section>


    <!--
    ============================================
    4. LOGOUT BUTTON
    ============================================

    id="admin-logout"
    - JavaScript uses this ID to find the button.

    type="button"
    - Prevents this button from submitting any form.
    - It is used only to trigger the logout operation.

    hidden
    - The logout button is initially hidden.
    - It becomes visible after successful login.
    -->




    <!--
    ============================================
    5. AXIOS LIBRARY
    ============================================

    Axios is a JavaScript HTTP client library.

    It allows the frontend to communicate with the Laravel API.

    It supports HTTP methods such as:
        GET     - Retrieve data.
        POST    - Send or create data.
        PUT     - Replace/update data.
        PATCH   - Partially update data.
        DELETE  - Delete data.

    This script loads Axios from a CDN (Content Delivery Network).

    After loading Axios, we can use the global "axios" object
    directly in our JavaScript code.

    Example:
        axios.get('/api/products');
        axios.post('/api/admin/login', credentials);

    IMPORTANT:
    Axios does not authenticate users or create Sanctum tokens.
    Laravel handles authentication and token creation.
    Axios only sends requests and receives responses.
    -->

    <div class="dashboard-panels">
        <section id="admin-ratings" class="panel" aria-labelledby="rating-title" hidden>
            <h2 id="rating-title">Experience ratings</h2>
            <div class="review-rating-layout">
                <div class="review-rating-summary">
                    <strong id="rating-average" class="rating-score">—</strong>
                    <div id="rating-average-stars" class="rating-summary-stars" aria-hidden="true"></div>
                    <p id="rating-total"></p>
                </div>
                <ol class="rating-columns" aria-label="Rating distribution">
                    @foreach (range(1, 5) as $star)
                        <li data-rating="{{ $star }}">
                            <span class="rating-column-count" data-count>0</span>
                            <div class="rating-column-track" aria-hidden="true"><span class="rating-column-bar"></span></div>
                            <span aria-label="{{ $star }} stars">{{ $star }} <span class="rating-axis-star" aria-hidden="true">&#9733;</span></span>
                        </li>
                    @endforeach
                </ol>
            </div>
            <section class="experience-comparison" aria-labelledby="experience-comparison-title">
                <h3 id="experience-comparison-title">Average by experience</h3>
                <p id="experience-comparison-period">All dates · scores out of 5</p>
                <ol class="experience-score-list" id="experience-score-list"></ol>
            </section>
        </section>
        <section id="admin-feedback" class="panel" aria-labelledby="feedback-title" hidden>
            <div id="feedback-insights" class="feedback-insights" hidden>
                <div class="feedback-intro">
                    <div><h3>Customer feedback</h3><p>Track bug reports, suggestions, and their progress.</p></div>
                    <svg class="feedback-illustration" viewBox="0 0 150 110" aria-hidden="true">
                        <path d="M52 49h76a8 8 0 0 1 8 8v29a8 8 0 0 1-8 8h-13l-13 12V94H52a8 8 0 0 1-8-8V57a8 8 0 0 1 8-8Z" fill="#c9b9dc"/>
                        <path d="M17 20h88a9 9 0 0 1 9 9v34a9 9 0 0 1-9 9H43L25 88V72h-8a9 9 0 0 1-9-9V29a9 9 0 0 1 9-9Z" fill="#fff8fc" stroke="#805276" stroke-width="2"/>
                        <path d="M27 39h65M27 52h44" stroke="#b47591" stroke-width="4" stroke-linecap="round"/>
                        <path d="M126 7v19m-9-9h18" stroke="#895b80" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                </div>
                <section class="feedback-chart" aria-labelledby="feedback-chart-title">
                    <h3 id="feedback-chart-title">Status breakdown</h3>
                    <div class="feedback-chart-body">
                        <div id="feedback-donut" class="feedback-donut" aria-hidden="true"><strong>—</strong></div>
                        <ul id="feedback-chart-legend" class="feedback-chart-legend" aria-live="polite"></ul>
                    </div>
                </section>
            </div>
            <div class="panel-heading">
                <h2 id="feedback-title">Feedback inbox</h2>
                <label id="feedback-type-control" class="feedback-control">Type
                    <select id="feedback-type">
                        <option value="">All types</option>
                        <option value="bug">Bugs</option>
                        <option value="suggestion">Suggestions</option>
                    </select>
                </label>
                <details id="review-filter-menu" class="review-filter-menu" hidden>
                    <summary>
                        <svg class="review-tool-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16l-6 7v5l-4 2v-7z"/></svg>
                        Filters<span id="review-filter-count" hidden></span>
                    </summary>
                    <div class="review-filter-fields">
                        <label id="review-subject-control" class="feedback-control">Experience
                            <select id="review-subject">
                                <option value="">All experiences</option>
                                <option>Overall Experience</option>
                                <option>Skin Analyses</option>
                                <option>Saved Products</option>
                                <option>Saved Looks</option>
                            </select>
                        </label>
                        <label id="review-rating-control" class="feedback-control">Stars
                            <select id="review-rating">
                                <option value="">All ratings</option>
                                @foreach (range(5, 1) as $stars)
                                    <option value="{{ $stars }}">{{ $stars }}/5</option>
                                @endforeach
                            </select>
                        </label>
                        <label id="review-month-control" class="feedback-control">Month and year
                            <input type="month" id="review-month">
                        </label>
                    </div>
                </details>
                <form id="review-search-form" class="review-tools-search" role="search" aria-label="Search reviews" hidden>
                    <input id="review-search" type="search" aria-label="Search reviews" placeholder="Search reviews" maxlength="150">
                    <button type="submit" id="review-search-button" aria-label="Search" title="Search">
                        <svg class="review-tool-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5" stroke-linecap="round"/></svg>
                    </button>
                </form>
                <button type="button" id="load-feedback" title="Refresh messages" aria-label="Refresh messages">
                    <span id="feedback-refresh-label">Refresh messages</span>
                    <svg id="review-refresh-icon" class="review-tool-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" hidden><path d="M20 11a8 8 0 1 0-2.3 6M20 5v6h-6"/></svg>
                </button>
            </div>
            <p id="feedback-status" role="status"></p>
            <ul id="feedback-list"></ul>
            <nav class="admin-pagination" aria-label="Feedback and reviews pages">
                <button type="button" id="previous-feedback" hidden>Previous</button>
                <button type="button" id="next-feedback" hidden>Next</button>
            </nav>
        </section>
    </div>
        @include('admin.customers')
            <section id="admin-ai-usage" class="panel" hidden>
                <header>
                    <h2>AI Usage &amp; Memberships</h2>
                    <p id="ai-usage-total" role="status"></p>
                </header>
                <form id="ai-usage-form">
                    <div id="ai-plan-grid" class="ai-grid">
                        <div class="ai-card">
                            <h3>Free</h3>
                            <label>Monthly AI actions per account
                                <input id="ai-monthly-limit" type="number" min="0" max="10000" step="1" required disabled>
                            </label>
                        </div>
                        <div class="ai-card ai-premium">
                            <h3>Premium</h3>
                            <label>Monthly AI actions per account
                                <input id="ai-premium-limit" type="number" min="0" max="10000" step="1" required disabled>
                            </label>
                        </div>
                    </div>
                    <button type="submit" disabled>Save plan limits</button>
                    <p id="ai-usage-status" role="status"></p>
                </form>
                <form id="ai-plan-form" class="ai-card">
                    <h3>Add a subscription plan</h3>
                    <div class="ai-grid">
                        <label>Plan name <input name="name" maxlength="60" placeholder="e.g. Plus" required></label>
                        <label>Monthly AI actions <input name="monthlyLimit" type="number" min="0" max="10000" step="1" required></label>
                    </div>
                    <button type="submit">Add plan</button>
                    <p id="ai-plan-status" role="status"></p>
                </form>
                <form id="ai-membership-form" class="ai-card">
                    <h3>Manage a customer's membership</h3>
                    <p class="ai-description">Use the reference from <a href="/admin/customers">Customers</a>. The selected duration starts today. Choose a custom date if needed.</p>
                    <div class="ai-grid">
                        <label>Customer reference <input name="reference" pattern="[A-Fa-f0-9]{12}" required></label>
                        <label>Plan <select name="plan"><option value="premium">Premium</option><option value="free">Free</option></select></label>
                        <label>Membership duration
                            <select name="duration">
                                <option value="1">1 month</option>
                                <option value="2">2 months</option>
                                <option value="12">1 year</option>
                                <option value="custom">Custom end date</option>
                                <option value="unlimited">No expiry</option>
                            </select>
                        </label>
                        <label id="membership-end-field" hidden>Membership end date <input name="endsOn" type="date" disabled></label>
                    </div>
                    <button type="submit">Save membership</button>
                    <p id="ai-membership-status" role="status"></p>
                </form>
            </section>
        </main>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/axios@1/dist/axios.min.js"></script>


    <script>

        /*
        =====================================================
        JAVASCRIPT – FRONTEND INTERACTION
        =====================================================

        JavaScript controls the behavior of the page.

        Its responsibilities in this example include:

        1. Reading login form values.
        2. Sending login credentials to Laravel using Axios.
        3. Receiving the Sanctum API token.
        4. Sending the token to protected API endpoints.
        5. Receiving dashboard statistics.
        6. Displaying statistics inside HTML elements.
        7. Sending logout requests.
        8. Updating the page after login and logout.
        */


        /*
        =====================================================
        PART 1: SELECT HTML ELEMENTS
        =====================================================

        document:
        - Represents the current HTML document.

        querySelector():
        - Finds the first HTML element matching a CSS selector.

        The # symbol means that we are selecting an element by ID.
        */

        // Select the login form using its unique ID.
        const form = document.querySelector('#admin-login-form');

        // Select the paragraph used to display success and error messages.
        const message = document.querySelector('#login-message');

        // Select the dashboard section containing all statistics cards.
        const stats = document.querySelector('#admin-stats');

        // Select the logout button.
        const logoutButton = document.querySelector('#admin-logout');


        /*
        adminToken:
        - Stores the Sanctum token returned by Laravel after login.
        - Initially, its value is null because the admin is not logged in.

        Why use let instead of const?
        - let allows the variable value to change.
        - After login, we assign the token to this variable.
        - After logout, we reset its value to null.

        IMPORTANT:
        This variable stores the token only in JavaScript memory.
        It is lost when the page is refreshed or closed.
        */

        let adminToken = null;
        const shell = document.querySelector('#admin-shell');
        const sidebar = document.querySelector('#admin-sidebar');
        const sidebarLinks = [...sidebar.querySelectorAll('a')];

        function selectSidebarLink(link) {
            sidebarLinks.forEach((item) => item.removeAttribute('aria-current'));
            link.setAttribute('aria-current', 'location');
        }


        const loginTitle = document.querySelector('.admin-login-title');
        const passwordInput = document.querySelector('#password');
        const passwordToggle = document.querySelector('#toggle-admin-password');
        passwordToggle.addEventListener('click', () => {
            const visible = passwordInput.type === 'password';
            passwordInput.type = visible ? 'text' : 'password';
            passwordToggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
            passwordToggle.setAttribute('aria-pressed', String(visible));
        });
        const ratingsPanel = document.querySelector('#admin-ratings');

        function renderActivity(days) {
            const chart = document.querySelector('#activity-chart');
            const breakdown = document.querySelector('#activity-data');
            chart.replaceChildren();
            breakdown.replaceChildren();
            if (!days.length) {
                chart.textContent = 'Activity data is unavailable.';
                return;
            }

            const maximum = Math.max(1, ...days.map(({ count }) => count));
            const bars = document.createElement('div');
            bars.className = 'activity-bars';
            bars.style.setProperty('--days', days.length);
            bars.setAttribute('aria-hidden', 'true');
            for (const { date, count } of days) {
                const bar = document.createElement('div');
                bar.className = 'activity-bar';
                bar.style.setProperty('--height', (count / maximum * 100) + '%');
                bar.title = date + ' · ' + count;
                bars.append(bar);
                const item = document.createElement('li');
                item.textContent = bar.title;
                breakdown.append(item);
            }
            const axis = document.createElement('div');
            axis.className = 'activity-axis';
            for (const day of [days[0], days[Math.floor(days.length / 2)], days.at(-1)]) {
                const label = document.createElement('span');
                label.textContent = day.date.slice(5);
                axis.append(label);
            }
            chart.append(bars, axis);
        }

        function renderExperienceAverages(entries) {
            const list = document.querySelector('#experience-score-list');
            const period = document.querySelector('#experience-comparison-period');
            const dateLabel = reviewMonth.value
                ? new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(reviewMonth.value + '-01T00:00:00Z'))
                : 'All dates';
            period.textContent = dateLabel + ' · scores out of 5';
            list.replaceChildren();
            if (!entries.length) {
                const empty = document.createElement('li');
                empty.textContent = 'No ratings for this period.';
                list.append(empty);
                return;
            }

            for (const entry of entries) {
                const average = Number(entry.average);
                const item = document.createElement('li');
                item.className = 'experience-score-card';
                const name = document.createElement('span');
                name.className = 'experience-score-name';
                name.textContent = entry.subject;

                const stars = document.createElement('span');
                stars.className = 'experience-card-stars';
                stars.textContent = '★★★★★';
                stars.style.setProperty('--score', (average / 5 * 100) + '%');
                stars.setAttribute('aria-hidden', 'true');

                const meta = document.createElement('div');
                meta.className = 'experience-score-meta';
                const score = document.createElement('strong');
                score.textContent = average.toFixed(1) + ' / 5';
                const count = document.createElement('small');
                count.textContent = entry.total + (Number(entry.total) === 1 ? ' rating' : ' ratings');
                meta.append(score, count);
                item.append(name, stars, meta);
                list.append(item);
            }
        }

        function renderRatings(distribution) {
            const rows = [...ratingsPanel.querySelectorAll('[data-rating]')];
            const counts = rows.map((row) => Number(distribution?.[row.dataset.rating] ?? 0));
            const total = counts.reduce((sum, count) => sum + count, 0);
            const weighted = rows.reduce((sum, row, i) => sum + Number(row.dataset.rating) * counts[i], 0);

            document.querySelector('#rating-average').textContent = total ? `${(weighted / total).toFixed(1)}/5` : '—';
            const rounded = total ? Math.round(weighted / total) : 0;
            document.querySelector('#rating-average-stars').textContent = '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
            document.querySelector('#rating-total').textContent = total
                ? ` · ${total} ${total === 1 ? 'rating' : 'ratings'}`
                : ' No ratings yet';
            rows.forEach((row, i) => {
                row.querySelector('.rating-column-bar').style.setProperty('--height', (100 * counts[i] / Math.max(1, ...counts)) + '%');
                row.querySelector('[data-count]').textContent = counts[i];
            });
        }
        const feedback = document.querySelector('#admin-feedback');
        const feedbackList = document.querySelector('#feedback-list');
        const feedbackStatus = document.querySelector('#feedback-status');
        const refreshFeedback = document.querySelector('#load-feedback');
        const previousFeedback = document.querySelector('#previous-feedback');
        const nextFeedback = document.querySelector('#next-feedback');
        const feedbackType = document.querySelector('#feedback-type');
        const reviewSubject = document.querySelector('#review-subject');
        const reviewRating = document.querySelector('#review-rating');
        const reviewMonth = document.querySelector('#review-month');
        const reviewSearch = document.querySelector('#review-search');
        const reviewSearchButton = document.querySelector('#review-search-button');
        let reviewSearchTerm = '';
        const feedbackStatuses = { new: 'New', in_progress: 'In progress', resolved: 'Resolved' };
        const customerPanel = document.querySelector('#admin-customers');
        const customerStatus = document.querySelector('#customer-status');
        const customerRows = document.querySelector('#customer-rows');
        const countryList = document.querySelector('#country-list');
        const customerPrev = document.querySelector('#customer-prev');
        const customerNext = document.querySelector('#customer-next');
        const customerRefresh = document.querySelector('#customer-refresh');
        const customerSubscription = document.querySelector('#customer-subscription');
        let customerPage = 1;

        function pageSummary(page) {
            return 'Showing ' + page.from + '–' + page.to + ' of ' + page.total
                + ' · Page ' + page.current_page + ' of ' + page.last_page;
        }

        const customerMap = document.querySelector('#customer-world-map');
        const mapZoomIn = document.querySelector('#customer-map-in');
        const mapZoomOut = document.querySelector('#customer-map-out');
        const mapReset = document.querySelector('#customer-map-reset');
        const mapWidth = 900;
        const mapHeight = 360;
        let mapZoom = 1;
        let mapX = 0;
        let mapY = 0;
        let mapDrag = null;

        function updateMapView() {
            const width = mapWidth / mapZoom;
            const height = mapHeight / mapZoom;
            mapX = Math.max(0, Math.min(mapX, mapWidth - width));
            mapY = Math.max(0, Math.min(mapY, mapHeight - height));
            customerMap.setAttribute('viewBox', [mapX, mapY, width, height].join(' '));
            customerMap.toggleAttribute('data-zoomed', mapZoom > 1);
            mapZoomIn.disabled = mapZoom >= 8;
            mapZoomOut.disabled = mapReset.disabled = mapZoom === 1;
        }

        function zoomMap(nextZoom) {
            const zoom = Math.max(1, Math.min(8, nextZoom));
            mapX += (mapWidth / mapZoom - mapWidth / zoom) / 2;
            mapY += (mapHeight / mapZoom - mapHeight / zoom) / 2;
            mapZoom = zoom;
            updateMapView();
        }

        mapZoomIn.addEventListener('click', () => zoomMap(mapZoom * 2));
        mapZoomOut.addEventListener('click', () => zoomMap(mapZoom / 2));
        mapReset.addEventListener('click', () => zoomMap(1));
        customerMap.addEventListener('pointerdown', (event) => {
            if (mapZoom === 1 || event.button !== 0 || !event.isPrimary) return;
            mapDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
        });
        customerMap.addEventListener('pointermove', (event) => {
            if (mapDrag?.id !== event.pointerId || !event.buttons) return;
            const dx = event.clientX - mapDrag.x;
            const dy = event.clientY - mapDrag.y;
            if (!mapDrag.moved && Math.hypot(dx, dy) < 4) return;
            if (!mapDrag.moved) customerMap.setPointerCapture(event.pointerId);
            mapDrag.moved = true;
            customerMap.toggleAttribute('data-dragging', true);
            const scale = mapWidth / (mapZoom * customerMap.clientWidth);
            mapX -= dx * scale;
            mapY -= dy * scale;
            mapDrag.x = event.clientX;
            mapDrag.y = event.clientY;
            updateMapView();
        });
        for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
            customerMap.addEventListener(event, () => {
                mapDrag = null;
                customerMap.removeAttribute('data-dragging');
            });
        }

        let worldGeometry;
        const countryAliases = new Map([
            ['united states', 'united states of america'], ['usa', 'united states of america'],
            ['uk', 'united kingdom'], ['uae', 'united arab emirates'],
            ['الأردن', 'jordan'], ['الاردن', 'jordan'], ['السعودية', 'saudi arabia'],
            ['مصر', 'egypt'], ['الإمارات', 'united arab emirates'], ['الامارات', 'united arab emirates'],
        ]);
        function countryKey(name) {
            const key = name.trim().toLowerCase();
            return countryAliases.get(key) ?? key;
        }

        async function renderCustomerMap(countries, token) {
            const map = document.querySelector('#customer-world-map');
            const note = document.querySelector('#customer-map-note');
            note.textContent = 'Loading country boundaries…';
            try {
                worldGeometry ??= axios.get('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json', { timeout: 10000 })
                    .then(({ data }) => data)
                    .catch((error) => { worldGeometry = undefined; throw error; });
                const world = await worldGeometry;
                if (adminToken !== token) return;

                const totals = new Map();
                for (const entry of countries) {
                    if (!entry.country) continue;
                    const key = countryKey(entry.country);
                    totals.set(key, (totals.get(key) ?? 0) + entry.analyses);
                }

                const scale = Math.max(1, ...totals.values());
                const arcs = world.arcs.map((arc) => {
                    let x = 0;
                    let y = 0;
                    return arc.map(([dx, dy]) => {
                        x += dx;
                        y += dy;
                        const lon = x * world.transform.scale[0] + world.transform.translate[0];
                        const lat = y * world.transform.scale[1] + world.transform.translate[1];
                        return [(lon + 180) * 2.5, (85 - lat) * 2.5].map((n) => n.toFixed(1)).join(',');
                    });
                });

                const shapes = document.createDocumentFragment();
                for (const country of world.objects.countries.geometries) {
                    const name = country.properties.name;
                    if (name === 'Antarctica') continue;
                    const count = totals.get(countryKey(name));
                    const polygons = country.type === 'Polygon' ? [country.arcs] : country.arcs;
                    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                    path.setAttribute('d', polygons.flatMap((polygon) => polygon.map((ring) => {
                        const points = ring.flatMap((index) => index >= 0 ? arcs[index] : [...arcs[~index]].reverse());
                        return 'M' + points.join('L') + 'Z';
                    })).join(''));
                    path.setAttribute('fill', count > 0 ? 'hsl(316 34% ' + (76 - 39 * count / scale) + '%)' : '#e5dce7');
                    const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
                    title.textContent = name + (count === undefined ? ' · No reported data' : ' · ' + count + ' analyses');
                    path.append(title);
                    if (count !== undefined) {
                        path.setAttribute('tabindex', '0');
                        path.setAttribute('aria-label', title.textContent);
                        const show = () => { note.textContent = title.textContent; };
                        path.addEventListener('click', show);
                        path.addEventListener('focus', show);
                    }
                    shapes.append(path);
                }
                map.replaceChildren(shapes);
                note.textContent = 'Darker purple means more analyses. Select a highlighted country for its count.';
            } catch {
                if (adminToken === token) note.textContent = 'Map unavailable. Country totals are listed below.';
            }
        }

        async function loadCustomers(page = 1) {
            const token = adminToken;
            customerPrev.disabled = customerNext.disabled = customerRefresh.disabled = customerSubscription.disabled = true;
            customerStatus.textContent = 'Loading customers…';
            try {
                const { data } = await axios.get('/api/admin/customers', {
                    params: { page, subscription: customerSubscription.value },
                    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
                });
                if (adminToken !== token) return;
                if (page === 1) void renderCustomerMap(data.countries, token);
                const customers = data.customers;
                const number = new Intl.NumberFormat();
                document.querySelector('#customer-total').textContent = number.format(data.profilesCount);
                document.querySelector('#customer-country-total').textContent = number.format(data.countries.filter(({ country }) => country).length);
                document.querySelector('#customer-analysis-total').textContent = number.format(data.countries.reduce((total, entry) => total + entry.analyses, 0));
                customerPage = customers.current_page;
                customerRows.replaceChildren();
                for (const customer of customers.data) {
                    const row = customerRows.insertRow();
                    for (const value of [customer.reference, customer.country || 'Not provided', customer.analyses, customer.planName, customer.subscriptionStatus?.replaceAll('_', ' ') ?? '—', customer.subscriptionSource ?? '—', customer.profileUpdatedAt ?? '—']) {
                        row.insertCell().textContent = value;
                    }
                }
                countryList.replaceChildren();
                const maximum = data.countries.reduce((max, entry) => Math.max(max, entry.profiles, entry.analyses), 1);
                for (const entry of data.countries) {
                    const item = document.createElement('li');
                    const country = entry.country || 'Country not provided';
                    const columns = document.createElement('div');
                    columns.className = 'country-chart-columns';

                    for (const [series, count, label] of [
                        ['profiles', entry.profiles, 'profiles'],
                        ['analyses', entry.analyses, 'analyses'],
                    ]) {
                        const column = document.createElement('div');
                        column.className = 'country-chart-column country-chart-' + series;
                        column.style.setProperty('--height', (100 * count / maximum) + '%');
                        const value = document.createElement('span');
                        value.textContent = number.format(count);
                        value.setAttribute('aria-label', count + ' ' + label);
                        column.append(value);
                        columns.append(column);
                    }

                    const name = document.createElement('span');
                    name.className = 'country-chart-name';
                    name.textContent = country;
                    item.append(columns, name);
                    countryList.append(item);
                }
                document.querySelector('#country-chart-empty').hidden = data.countries.length > 0;
                customerStatus.textContent = customers.total ? pageSummary(customers) : 'No customer profiles yet.';
                customerPrev.hidden = customerPage <= 1;
                customerNext.hidden = customerPage >= customers.last_page;
            } catch {
                if (adminToken === token) customerStatus.textContent = 'Could not load customers. Try refreshing.';
            } finally {
                if (adminToken === token) customerPrev.disabled = customerNext.disabled = customerRefresh.disabled = customerSubscription.disabled = false;
            }
        }

        customerPrev.addEventListener('click', () => loadCustomers(customerPage - 1));
        customerNext.addEventListener('click', () => loadCustomers(customerPage + 1));
        customerRefresh.addEventListener('click', () => loadCustomers(customerPage));
        customerSubscription.addEventListener('change', () => loadCustomers());
        let feedbackMode = null;
        let feedbackRequest = 0;

        const aiUsagePanel = document.querySelector('#admin-ai-usage');
        const aiUsageForm = document.querySelector('#ai-usage-form');
        const aiLimit = document.querySelector('#ai-monthly-limit');
        const aiPremiumLimit = document.querySelector('#ai-premium-limit');
        const aiUsageSave = aiUsageForm.querySelector('button');
        const aiUsageStatus = document.querySelector('#ai-usage-status');
        const aiUsageTotal = document.querySelector('#ai-usage-total');
        let aiUsagePending = false;

        async function updateAiUsage(limits) {
            if (!adminToken || aiUsagePending) return;
            const token = adminToken;
            const saving = limits !== undefined;
            const options = { headers: { Accept: 'application/json', Authorization: `Bearer ${token}` } };
            aiUsagePending = true;
            aiLimit.disabled = aiPremiumLimit.disabled = aiUsageSave.disabled = true;
            aiUsageStatus.textContent = saving ? 'Saving limit…' : 'Loading usage…';
            try {
                const { data } = saving
                    ? await axios.patch('/api/admin/ai-usage', limits, options)
                    : await axios.get('/api/admin/ai-usage', options);
                if (adminToken !== token) return;
                aiLimit.value = data.monthlyLimit;
                aiPremiumLimit.value = data.premiumLimit;
                renderCustomPlans(data.customPlans);
                aiUsageTotal.textContent = `${data.actionsThisMonth} AI actions used across all accounts this month`;
                aiUsageStatus.textContent = saving ? 'Monthly limit saved.' : '';
                aiLimit.disabled = aiPremiumLimit.disabled = aiUsageSave.disabled = false;
            } catch (error) {
                if (adminToken !== token) return;
                aiUsageStatus.textContent = error.response?.data?.message ?? error.response?.data?.error
                    ?? (saving ? 'Could not save the limit.' : 'Could not load AI usage. Reopen this page to retry.');
                if (saving) aiLimit.disabled = aiPremiumLimit.disabled = aiUsageSave.disabled = false;
            } finally {
                if (adminToken === token) aiUsagePending = false;
            }
        }

        aiUsageForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const customLimits = Array.from(planGrid.querySelectorAll('[data-plan-limit]'), (input) => ({
                code: input.dataset.planLimit,
                monthlyLimit: input.valueAsNumber,
            }));
            void updateAiUsage({ monthlyLimit: aiLimit.valueAsNumber, premiumLimit: aiPremiumLimit.valueAsNumber, customLimits });
        });

        const membershipForm = document.querySelector('#ai-membership-form');
        const membershipStatus = document.querySelector('#ai-membership-status');
        const membershipSave = membershipForm.querySelector('button');
        const membershipPlan = membershipForm.elements.plan;
        const membershipEnd = membershipForm.elements.endsOn;
        const membershipDuration = membershipForm.elements.duration;
        const membershipEndField = document.querySelector('#membership-end-field');

        function syncMembershipDuration() {
            membershipDuration.disabled = membershipPlan.value === 'free';
            const custom = !membershipDuration.disabled && membershipDuration.value === 'custom';
            membershipEnd.disabled = !custom;
            membershipEnd.required = custom;
            membershipEndField.hidden = !custom;
        }
        const planForm = document.querySelector('#ai-plan-form');
        const planGrid = document.querySelector('#ai-plan-grid');
        const planStatus = document.querySelector('#ai-plan-status');
        const planSave = planForm.querySelector('button');

        function renderCustomPlans(plans) {
            const selected = membershipPlan.value;
            membershipPlan.querySelectorAll('[data-custom]').forEach((option) => option.remove());
            planGrid.querySelectorAll('[data-custom-plan]').forEach((card) => card.remove());

            for (const plan of plans) {
                const option = new Option(plan.name, plan.code);
                option.dataset.custom = '';
                membershipPlan.add(option);
                const card = document.createElement('div');
                card.className = 'ai-card';
                card.dataset.customPlan = '';
                const title = document.createElement('h3');
                title.textContent = plan.name;
                const label = document.createElement('label');
                label.textContent = 'Monthly AI actions per account';
                const input = document.createElement('input');
                input.type = 'number';
                input.min = '0';
                input.max = '10000';
                input.step = '1';
                input.required = true;
                input.value = plan.monthlyLimit;
                input.dataset.planLimit = plan.code;
                label.append(input);
                card.append(title, label);
                planGrid.append(card);
                            }
            membershipPlan.value = selected;
        }

        planForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const token = adminToken;
            if (!token || planSave.disabled) return;
            planSave.disabled = true;
            planStatus.textContent = 'Adding plan…';
            try {
                const { data } = await axios.post('/api/admin/ai-usage/plans', {
                    name: planForm.elements.name.value,
                    monthlyLimit: planForm.elements.monthlyLimit.valueAsNumber,
                }, { headers: { Accept: 'application/json', Authorization: `Bearer ${token}` } });
                if (adminToken !== token) return;
                renderCustomPlans(data.customPlans);
                planForm.reset();
                planStatus.textContent = 'Plan added and visible on the Plans page.';
            } catch (error) {
                if (adminToken === token) planStatus.textContent = error.response?.data?.message ?? error.response?.data?.error ?? 'Could not add the plan.';
            } finally {
                if (adminToken === token) planSave.disabled = false;
            }
        });
        membershipPlan.addEventListener('change', syncMembershipDuration);
        membershipDuration.addEventListener('change', syncMembershipDuration);
        syncMembershipDuration();

        membershipForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const token = adminToken;
            if (!token || membershipSave.disabled) return;
            membershipSave.disabled = true;
            membershipStatus.textContent = 'Saving membership…';
            try {
                const planName = membershipPlan.selectedOptions[0].text;
                const { data } = await axios.patch('/api/admin/ai-usage/membership', {
                    reference: membershipForm.elements.reference.value.trim(),
                    plan: membershipPlan.value,
                    durationMonths: !membershipDuration.disabled && ['1', '2', '12'].includes(membershipDuration.value) ? Number(membershipDuration.value) : null,
                    endsOn: membershipEnd.disabled ? null : membershipEnd.value,
                }, { headers: { Accept: 'application/json', Authorization: `Bearer ${token}` } });
                if (adminToken === token) membershipStatus.textContent = `${data.reference} is now on ${planName}.`;
            } catch (error) {
                if (adminToken === token) membershipStatus.textContent = error.response?.data?.message ?? error.response?.data?.error ?? 'Could not save membership.';
            } finally {
                if (adminToken === token) membershipSave.disabled = false;
            }
        });

        const overviewRefresh = document.querySelector('#overview-refresh');
        const overviewStatus = document.querySelector('#overview-status');

        function renderOverview(data) {
            for (const card of stats.querySelectorAll('[data-stat]')) {
                card.textContent = data[card.dataset.stat] ?? '—';
            }
            const plans = document.querySelector('#overview-plans');
            plans.replaceChildren();
            const totalAccounts = data.planCounts.reduce((total, plan) => total + plan.count, 0);
            for (const plan of data.planCounts) {
                const card = document.createElement('article');
                const name = document.createElement('h3');
                const count = document.createElement('strong');
                name.textContent = plan.name;
                count.textContent = new Intl.NumberFormat().format(plan.count);
                const share = document.createElement('progress');
                share.max = Math.max(1, totalAccounts);
                share.value = plan.count;
                share.setAttribute('aria-label', plan.name + ' share of accounts');
                card.append(name, count, share);
                plans.append(card);
            }

            const activity = document.querySelector('#overview-activity');
            const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
            activity.replaceChildren();
            for (const event of data.recentActivity) {
                const row = activity.insertRow();
                row.insertCell().textContent = event.action;
                const reference = document.createElement('code');
                reference.textContent = event.reference;
                row.insertCell().append(reference);
                const timestamp = new Date(event.occurredAt.replace(' ', 'T') + 'Z');
                row.insertCell().textContent = Number.isNaN(timestamp.getTime()) ? '—' : dateFormat.format(timestamp);
            }
            document.querySelector('#overview-activity-table').hidden = !data.recentActivity.length;
            document.querySelector('#overview-activity-empty').hidden = !!data.recentActivity.length;
            renderActivity(data.analysisActivity ?? []);
            renderRatings(data.ratingDistribution);
        }

        async function refreshOverview() {
            const token = adminToken;
            if (!token || stats.hidden || overviewRefresh.disabled) return;
            overviewRefresh.disabled = true;
            try {
                const { data } = await axios.get('/api/admin/overview', {
                    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
                });
                if (adminToken === token) {
                    renderOverview(data);
                    overviewStatus.textContent = '';
                }
            } catch {
                if (adminToken === token) overviewStatus.textContent = 'Could not refresh the overview.';
            } finally {
                if (adminToken === token) overviewRefresh.disabled = false;
            }
        }

        overviewRefresh.addEventListener('click', refreshOverview);
        setInterval(() => { if (!document.hidden) void refreshOverview(); }, 30000);

        function showAdminPage() {
            if (!adminToken) return;

            const legacyPages = {
                '#admin-customers': '/admin/customers',
                '#admin-feedback': '/admin/feedback',
                '#admin-ratings': '/admin/reviews',
            };
            const path = legacyPages[location.hash] ?? location.pathname;
            const reviews = path === '/admin/reviews';
            const customers = path === '/admin/customers';
            const mode = reviews ? 'review' : path === '/admin/feedback' ? 'feedback' : null;
            const aiUsage = path === '/admin/ai-usage';
            const openingAiUsage = aiUsage && aiUsagePanel.hidden;
            aiUsagePanel.hidden = !aiUsage;
            if (openingAiUsage) void updateAiUsage();
            stats.hidden = customers || aiUsage || mode !== null;
            ratingsPanel.hidden = !reviews;
            feedback.hidden = mode === null;
            feedback.dataset.mode = mode ?? '';
            document.querySelector('#feedback-insights').hidden = mode !== 'feedback';
            customerPanel.hidden = !customers;
            document.querySelector('#feedback-title').textContent = reviews ? 'Customer reviews' : 'Feedback inbox';
            document.querySelector('#feedback-type-control').hidden = reviews;
            const filterMenu = document.querySelector('#review-filter-menu');
            filterMenu.hidden = !reviews;
            if (!reviews) filterMenu.open = false;
            document.querySelector('#review-search-form').hidden = !reviews;
            document.querySelector('#feedback-refresh-label').hidden = reviews;
            document.querySelector('#review-refresh-icon').toggleAttribute('hidden', !reviews);
            refreshFeedback.toggleAttribute('data-review', reviews);
            if (reviews) {
                previousFeedback.parentElement.prepend(feedbackStatus);
            } else {
                feedbackList.before(feedbackStatus);
            }
            const link = sidebarLinks.find((item) => item.pathname === path) ?? sidebarLinks[0];
            selectSidebarLink(link);

            if (customers && !customerRefresh.disabled && !customerRows.children.length) void loadCustomers();
            if (feedbackMode !== mode) {
                feedbackMode = mode;
                feedbackRequest++;
                feedbackList.replaceChildren();
                previousFeedback.hidden = nextFeedback.hidden = true;
                if (mode) void loadFeedback();
            }
            window.scrollTo(0, 0);
        }

        sidebarLinks.forEach((link) => link.addEventListener('click', (event) => {
            if (!adminToken || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (location.href !== link.href) history.pushState(null, '', link.href);
            showAdminPage();
        }));
        window.addEventListener('popstate', showAdminPage);
        window.addEventListener('hashchange', showAdminPage);

        let feedbackPage = 1;

        function makeStatusControl(entry, token) {
            const result = document.createElement('span');
            result.className = 'feedback-save-result';
            result.setAttribute('role', 'status');

            async function save(status, setPending, sync) {
                if (entry.status === status) return;
                const requestAtSave = feedbackRequest;
                const previousStatus = entry.status;
                setPending(true);
                result.textContent = 'Saving…';
                try {
                    const { data } = await axios.patch('/api/admin/feedback/' + entry.id, { status }, {
                        headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
                    });
                    if (feedbackMode === 'feedback' && adminToken === token && feedbackRequest === requestAtSave && previousStatus !== data.status) {
                        feedbackCounts[previousStatus] = Math.max(0, Number(feedbackCounts[previousStatus] ?? 0) - 1);
                        feedbackCounts[data.status] = Number(feedbackCounts[data.status] ?? 0) + 1;
                        renderFeedbackChart();
                    }
                    entry.status = data.status;
                    result.textContent = 'Saved.';
                } catch {
                    result.textContent = 'Could not save. Try again.';
                } finally {
                    sync();
                    setPending(false);
                }
            }

            const control = document.createElement('div');
            control.className = 'feedback-control feedback-status-control';
            const group = document.createElement('div');
            group.className = 'feedback-status-buttons';
            group.setAttribute('role', 'group');
            group.setAttribute('aria-label', 'Message status');
            const symbols = { new: '○', in_progress: '◐', resolved: '✓' };
            const buttons = [];
            const sync = () => buttons.forEach((button) => {
                button.setAttribute('aria-pressed', String(button.dataset.status === entry.status));
            });
            const setPending = (pending) => buttons.forEach((button) => { button.disabled = pending; });
            for (const [status, text] of Object.entries(feedbackStatuses)) {
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.status = status;
                const symbol = document.createElement('span');
                symbol.className = 'feedback-status-symbol';
                symbol.setAttribute('aria-hidden', 'true');
                symbol.textContent = symbols[status];
                button.append(symbol, text);
                button.addEventListener('click', () => save(status, setPending, sync));
                buttons.push(button);
                group.append(button);
            }
            sync();
            control.append('Status', group, result);
            return control;
        }

        let feedbackCounts = {};
        const feedbackChartColors = { new: '#986884', in_progress: '#ac91c7', resolved: '#518c7b' };

        function renderFeedbackChart() {
            const donut = document.querySelector('#feedback-donut');
            const legend = document.querySelector('#feedback-chart-legend');
            const items = Object.entries(feedbackStatuses);
            const total = items.reduce((sum, [key]) => sum + Number(feedbackCounts[key] ?? 0), 0);
            let offset = 0;
            const bands = [];
            legend.replaceChildren();
            for (const [key, label] of items) {
                const count = Number(feedbackCounts[key] ?? 0);
                const color = feedbackChartColors[key];
                if (count && total) {
                    const next = offset + count / total * 100;
                    bands.push(color + ' ' + offset + '% ' + next + '%');
                    offset = next;
                }
                const item = document.createElement('li');
                item.style.setProperty('--status-color', color);
                const name = document.createElement('span');
                const number = document.createElement('strong');
                name.textContent = label;
                number.textContent = count;
                item.append(name, number);
                legend.append(item);
            }
            donut.style.setProperty('--segments', bands.length ? 'conic-gradient(' + bands.join(',') + ')' : '#efe6ee');
            donut.querySelector('strong').textContent = total;
        }

        async function loadFeedback(page = 1) {
            if (!feedbackMode) return;
            if (feedbackMode === 'review') {
                const count = [reviewSubject.value, reviewRating.value, reviewMonth.value].filter(Boolean).length;
                const badge = document.querySelector('#review-filter-count');
                badge.textContent = '(' + count + ')';
                badge.hidden = count === 0;
            }
            const token = adminToken;
            const request = ++feedbackRequest;
            const isCurrent = () => adminToken === token && feedbackRequest === request;
            feedbackType.disabled = reviewSubject.disabled = reviewRating.disabled = reviewMonth.disabled = reviewSearch.disabled = reviewSearchButton.disabled = true;
            refreshFeedback.disabled = previousFeedback.disabled = nextFeedback.disabled = true;
            feedbackStatus.textContent = 'Loading messages…';
            try {
                const { data } = await axios.get('/api/admin/feedback', {
                    params: {
                        page,
                        type: feedbackMode === 'review' ? 'review' : feedbackType.value || 'feedback',
                        subject: feedbackMode === 'review' ? reviewSubject.value || undefined : undefined,
                        rating: feedbackMode === 'review' ? reviewRating.value || undefined : undefined,
                        month: feedbackMode === 'review' ? reviewMonth.value || undefined : undefined,
                        search: feedbackMode === 'review' ? reviewSearchTerm || undefined : undefined,
                    },
                    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
                });
                if (!isCurrent()) return;
                if (feedbackMode === 'review') {
                    renderRatings(data.ratingDistribution);
                    renderExperienceAverages(data.experienceAverages ?? []);
                } else {
                    feedbackCounts = data.statusDistribution ?? {};
                    renderFeedbackChart();
                }
                feedbackPage = data.current_page;
                feedbackList.replaceChildren();
                for (const entry of data.data) {
                    const item = document.createElement('li');
                    const title = document.createElement('strong');
                    const details = document.createElement('p');
                    title.textContent = `${entry.subject} · ${entry.type}`;
                    if (entry.rating !== null) {
                        title.textContent += ` · ${entry.rating}/5 ★`;
                    }
                    details.textContent = entry.message;
                    if (feedbackMode === 'feedback') {
                        const header = document.createElement('div');
                        header.className = 'feedback-entry-header';
                        item.dataset.feedbackType = entry.type;
                        const namespace = 'http://www.w3.org/2000/svg';
                        const icon = document.createElementNS(namespace, 'svg');
                        icon.setAttribute('class', 'feedback-entry-icon');
                        icon.setAttribute('viewBox', '0 0 24 24');
                        icon.setAttribute('aria-hidden', 'true');
                        const shape = document.createElementNS(namespace, 'path');
                        shape.setAttribute('d', entry.type === 'bug'
                            ? 'M12 3 2 20h20L12 3Zm0 6v4m0 3v1'
                            : 'M9 19h6m-5 3h4M9 16c0-2-3-3-3-7a6 6 0 1 1 12 0c0 4-3 5-3 7');
                        shape.setAttribute('fill', 'none');
                        shape.setAttribute('stroke', 'currentColor');
                        shape.setAttribute('stroke-width', '1.6');
                        shape.setAttribute('stroke-linecap', 'round');
                        shape.setAttribute('stroke-linejoin', 'round');
                        icon.append(shape);
                        const heading = document.createElement('div');
                        const meta = document.createElement('span');
                        meta.className = 'feedback-entry-meta';
                        const date = entry.created_at?.slice(0, 10);
                        const label = entry.type === 'bug' ? 'Bug report' : 'Suggestion';
                        meta.textContent = date ? label + ' · ' + date : label;
                        title.textContent = entry.subject;
                        heading.append(title, meta);
                        header.append(icon, heading);
                        item.append(header);
                    } else {
                        const header = document.createElement('div');
                        header.className = 'review-card-heading';
                        const subject = document.createElement('div');
                        title.textContent = entry.subject;
                        subject.append(title);
                        if (entry.created_at) {
                            const date = document.createElement('time');
                            date.className = 'review-card-meta';
                            date.dateTime = entry.created_at.slice(0, 10);
                            date.textContent = date.dateTime;
                            subject.append(date);
                        }
                        header.append(subject);
                        if (entry.rating >= 1 && entry.rating <= 5) {
                            const stars = document.createElement('span');
                            stars.className = 'review-card-stars';
                            stars.setAttribute('role', 'img');
                            stars.setAttribute('aria-label', entry.rating + ' out of 5 stars');
                            stars.textContent = '★'.repeat(entry.rating) + '☆'.repeat(5 - entry.rating);
                            header.append(stars);
                        }
                        item.append(header);
                    }
                    if (entry.message) item.append(details);
                    if (feedbackMode === 'feedback') item.append(makeStatusControl(entry, token));
                    feedbackList.append(item);
                }
                feedbackStatus.textContent = data.total ? pageSummary(data) : 'No feedback matches this filter.';
                previousFeedback.hidden = feedbackPage <= 1;
                nextFeedback.hidden = feedbackPage >= data.last_page;
            } catch {
                if (isCurrent()) feedbackStatus.textContent = 'Could not load feedback. Try refreshing.';
            } finally {
                if (isCurrent()) feedbackType.disabled = reviewSubject.disabled = reviewRating.disabled = reviewMonth.disabled = reviewSearch.disabled = reviewSearchButton.disabled = refreshFeedback.disabled = previousFeedback.disabled = nextFeedback.disabled = false;
            }
        }

        feedbackType.addEventListener('change', () => loadFeedback());
        reviewSubject.addEventListener('change', () => loadFeedback());
        reviewRating.addEventListener('change', () => loadFeedback());
        reviewMonth.addEventListener('change', () => loadFeedback());
        document.querySelector('#review-search-form').addEventListener('submit', (event) => {
            event.preventDefault();
            reviewSearchTerm = reviewSearch.value.trim();
            void loadFeedback();
        });
        reviewSearch.addEventListener('input', () => {
            if (!reviewSearch.value && reviewSearchTerm) {
                reviewSearchTerm = '';
                void loadFeedback();
            }
        });
        refreshFeedback.addEventListener('click', () => loadFeedback());
        previousFeedback.addEventListener('click', () => loadFeedback(feedbackPage - 1));
        nextFeedback.addEventListener('click', () => loadFeedback(feedbackPage + 1));


        /*
        form.querySelector():
        - Searches for an element inside the selected form,
          instead of searching the entire document.

        button[type="submit"]:
        - Selects the button whose type attribute is "submit".

        This button will be disabled while the login request
        is being processed.
        */

        const button = form.querySelector('button[type="submit"]');



        /*
        =====================================================
        PART 2: ADMIN LOGIN
        =====================================================

        addEventListener():
        - Registers an event listener on an HTML element.

        'submit':
        - The event triggered when the user submits the form.

        async:
        - Makes this function asynchronous.
        - Allows us to use await inside it.

        event:
        - Represents the submit event.
        - Contains information about the event that occurred.

        The login flow starts when the user clicks Sign in
        or submits the form using the keyboard.
        */


        form.addEventListener('submit', async (event) => {


            /*
            PREVENT DEFAULT FORM SUBMISSION

            event.preventDefault():

            - Stops the browser's default form submission behavior.
            - Normally, an HTML form submission may reload the page.
            - We do not want the browser to reload the page.
            - We want JavaScript and Axios to handle the request instead.

            This allows us to send data asynchronously
            without a traditional page reload.
            */

            event.preventDefault();


            /*
            HIDE OLD DASHBOARD DATA

            stats.hidden = true;

            - Hides the dashboard section.
            - This prevents previously displayed statistics
              from remaining visible while a new login is attempted.
            */


            stats.hidden = true;


            /*
            DISABLE LOGIN BUTTON

            button.disabled = true;

            - Prevents the user from clicking the login button repeatedly.
            - Helps avoid multiple simultaneous login requests.
            */


            button.disabled = true;


            /*
            DISPLAY LOADING MESSAGE

            textContent:
            - Gets or sets the plain text inside an HTML element.

            Here, it updates the message paragraph
            to inform the user that login is in progress.
            */


            message.textContent = 'Signing in…';



            /*
            =====================================================
            PART 3: COLLECT LOGIN CREDENTIALS
            =====================================================

            We create a JavaScript object containing the email
            and password entered by the user.

            form.elements:
            - Provides access to the form's controls.

            form.elements.email:
            - Selects the input whose name is "email".

            .value:
            - Retrieves the current value entered by the user.

            The same applies to the password field.

            IMPORTANT:
            We are reading values from HTML inputs
            and preparing them to be sent to Laravel.
            */


            const credentials = {
                email: form.elements.email.value,
                password: form.elements.password.value,
            };


            /*
            Example credentials object:

            {
                email: "admin@example.com",
                password: "12345678"
            }

            This is a JavaScript object, not yet an HTTP request.
            Axios will send it to the backend.
            */



            /*
            =====================================================
            PART 4: SEND LOGIN REQUEST USING AXIOS
            =====================================================

            try:
            - Starts a block of code where errors may occur.
            - If an awaited Axios request fails, execution
              moves to the catch block.

            axios.post(URL, DATA, CONFIG):

            Axios POST syntax has three main arguments:

            1. URL:
               The Laravel API endpoint.

            2. DATA:
               The request body sent to Laravel.

            3. CONFIG:
               Optional request configuration, such as headers.

            await:
            - Waits for the HTTP response before continuing.
            - Prevents the code from trying to read the response
              before Axios receives it.
            */


            try {

                const response = await axios.post(

                    // 1. API endpoint:
                    // Laravel login route.
                    '/api/admin/login',

                    // 2. Request body:
                    // Sends the email and password object.
                    credentials,

                    // 3. Request configuration:
                    {
                        headers: {

                            /*
                            Accept: application/json

                            - Tells Laravel that the client expects
                              a JSON response.

                            - This is useful for API error handling
                              and JSON validation responses.
                            */

                            Accept: 'application/json'
                        },
                    }
                );



                /*
                =====================================================
                PART 5: EXTRACT THE SANCTUM TOKEN
                =====================================================

                Laravel returns a JSON response similar to:

                {
                    "token": "1|abcdef123456..."
                }

                Axios stores the response body inside response.data.

                Therefore:

                response.data.token

                retrieves the token value from the JSON response.

                response:
                - Contains the complete HTTP response information.

                response.data:
                - Contains the response body returned by Laravel.

                response.data.token:
                - Accesses the token property inside that body.
                */


                const token = response.data.token;



                /*
                CHECK WHETHER THE TOKEN EXISTS

                !token:
                - Means the token value is missing or falsy.

                if:
                - Executes the block only when the condition is true.

                return:
                - Stops the current function immediately.

                If Laravel does not return a token,
                we display an error message and stop the login flow.
                */


                if (!token) {

                    message.textContent =
                        'The server did not return a token.';

                    return;
                }



                /*
                =====================================================
                PART 6: FETCH ADMIN DASHBOARD STATISTICS
                =====================================================

                After obtaining the token, we request the admin overview.

                axios.get(URL, CONFIG):

                - GET is used because we want to retrieve data.
                - We do not send login credentials again.
                - Instead, we send the Sanctum token in the header.

                Laravel protects this endpoint using auth:sanctum.

                Authorization header format:

                Authorization: Bearer YOUR_TOKEN

                Bearer:
                - Indicates that the value following it
                  is an access token used for authentication.

                Laravel Sanctum reads and validates this token.
                */


                const overview = await axios.get(

                    // Laravel admin dashboard endpoint.
                    '/api/admin/overview',

                    // Request configuration.
                    {
                        headers: {

                            // Tell Laravel that we expect JSON.
                            Accept: 'application/json',

                            /*
                            Authorization header:

                            Sends the token returned by the login endpoint.

                            Template literal (` `):
                            - Allows JavaScript variables to be inserted
                              into a string using ${variable}.

                            Example:
                            If token = "1|abcdef123456"

                            The final header becomes:
                            Authorization: Bearer 1|abcdef123456
                            */

                            Authorization: `Bearer ${token}`,
                        },
                    }
                );



                /*
                =====================================================
                PART 7: DISPLAY THE DASHBOARD STATISTICS
                =====================================================

                Laravel returns a JSON response similar to:

                {
                    "profilesCount": 120,
                    "analysesCount": 350,
                    "productsCount": 80,
                    "aiActionsThisMonth": 25,
                    "looksCount": 45
                }

                We need to place each value inside its corresponding
                HTML statistics card.

                querySelectorAll('[data-stat]'):
                - Selects ALL elements inside the dashboard
                  that have a data-stat attribute.

                for...of:
                - Loops through an iterable collection.
                - In this example, it processes each statistics element.

                card:
                - Represents the current HTML element in the loop.

                card.dataset.stat:
                - Reads the value of the HTML data-stat attribute.

                Example:
                data-stat="profilesCount"

                card.dataset.stat returns:
                "profilesCount"

                overview.data[card.dataset.stat]:
                - Uses that string as a property name to retrieve
                  the matching value from Laravel's JSON response.

                Example:
                overview.data["profilesCount"] returns 120.

                card.textContent:
                - Sets the text displayed inside the current HTML element.

                ?? (Nullish coalescing operator):
                - Uses the value on the left if it is not null or undefined.
                - Otherwise, it uses the fallback value on the right.

                Here, a dash is displayed if the statistic is missing.
                */


                for (const card of stats.querySelectorAll('[data-stat]')) {

                    card.textContent =
                        overview.data[card.dataset.stat] ?? '—';

                }



                /*
                =====================================================
                PART 8: UPDATE THE USER INTERFACE AFTER LOGIN
                =====================================================

                These statements run only after both Axios requests
                have completed successfully:

                1. Login request.
                2. Dashboard overview request.
                */


                // Show the dashboard statistics section.
                renderOverview(overview.data);

                ratingsPanel.hidden = false;
                sidebar.hidden = false;
                shell.classList.add('with-sidebar');
                selectSidebarLink(sidebarLinks[0]);
                loginTitle.hidden = true;
                stats.hidden = false;


                // Save the Sanctum token in JavaScript memory.
                // It will be used for future authenticated requests.
                adminToken = token;
                showAdminPage();


                // Hide the login form because authentication succeeded.
                form.hidden = true;


                // Show the logout button.
                logoutButton.hidden = false;


                // Display a successful login message.
                message.textContent = 'Signed in successfully.';


                /*
                form.reset():

                - Resets all form controls to their initial values.
                - Clears the email and password fields in this example.

                This prevents the password from remaining visible
                inside the login input after successful authentication.
                */


                form.reset();



            /*
            =====================================================
            PART 9: HANDLE LOGIN ERRORS
            =====================================================

            catch(error):

            - Executes if an error occurs inside the try block.
            - Axios normally rejects its Promise when the server
              returns an unsuccessful HTTP status, such as 401, 403,
              404, 422, or 500.

            error:
            - Contains information about the failure.

            error.response:
            - Contains the HTTP response if the server returned one.

            error.response.data:
            - Contains the response body returned by Laravel.

            error.response.data.message:
            - Attempts to retrieve Laravel's error message.

            Optional chaining (?.):
            - Safely accesses nested properties.
            - Prevents an error if an intermediate property is missing.

            Nullish coalescing (??):
            - Uses the default message when the Laravel message
              is null or undefined.

            IMPORTANT:
            A network failure may not contain error.response,
            so the fallback message is useful.
            */


            } catch (error) {

                message.textContent =
                    error.response?.data?.message ??
                    'Could not complete sign-in.';


            } finally {

                /*
                =====================================================
                PART 10: FINALLY BLOCK
                =====================================================

                finally:
                - Executes after try/catch, whether the operation
                  succeeds or fails.

                Re-enable the login button so the user can try again
                or continue using the page.

                This is important because the button was disabled
                before the Axios request started.
                */


                button.disabled = false;

            }

        });



        /*
        =====================================================
        PART 11: ADMIN LOGOUT
        =====================================================

        addEventListener('click', ...):

        - Listens for a click on the logout button.

        async:
        - Allows us to use await for the logout HTTP request.

        The logout process begins when the authenticated admin
        clicks the Sign out button.
        */


        logoutButton.addEventListener('click', async () => {


            /*
            Disable the logout button while the request is processing.

            This prevents repeated logout requests.
            */


            logoutButton.disabled = true;


            /*
            try:
            - Starts the block that sends the logout request.
            */


            try {

                /*
                =====================================================
                PART 12: SEND LOGOUT REQUEST USING AXIOS
                =====================================================

                axios.post(URL, DATA, CONFIG):

                URL:
                /api/admin/logout

                DATA:
                null

                - No additional request body is needed for this logout
                  endpoint because the authenticated user is identified
                  through the Sanctum token.

                CONFIG:
                - Contains the request headers.

                Authorization:
                - Sends the current admin's token.

                Laravel's auth:sanctum middleware validates the token
                and identifies the authenticated user.

                Then the logout controller executes:

                $request->user()
                    ->currentAccessToken()
                    ->delete();

                This deletes the current personal access token
                from the personal_access_tokens database table.

                After successful deletion, that token can no longer
                authenticate future protected API requests.
                */


                await axios.post(

                    '/api/admin/logout',

                    // No request body is required.
                    null,

                    {
                        headers: {

                            // Expect a JSON response from Laravel.
                            Accept: 'application/json',

                            // Send the currently authenticated user's token.
                            Authorization: `Bearer ${adminToken}`,

                        },
                    }
                );



                /*
                =====================================================
                PART 13: RESET THE FRONTEND AFTER LOGOUT
                =====================================================

                These statements execute only after the logout request
                has completed successfully.
                */


                // Remove the token from JavaScript memory.
                adminToken = null;
                overviewRefresh.disabled = false;
                overviewStatus.textContent = '';
                aiUsagePanel.hidden = true;
                aiUsagePending = false;
                aiUsageForm.reset();
                membershipForm.reset();
                planForm.reset();
                planStatus.textContent = '';
                planSave.disabled = false;
                renderCustomPlans([]);
                membershipStatus.textContent = '';
                membershipSave.disabled = false;
                syncMembershipDuration();
                aiUsageTotal.textContent = '';
                aiUsageStatus.textContent = '';
                feedbackMode = null;
                feedbackRequest++;
                feedback.hidden = true;
                customerPanel.hidden = true;
                customerMap.replaceChildren();
                zoomMap(1);
                customerPanel.querySelectorAll('.customer-metric strong').forEach((metric) => { metric.textContent = '—'; });
                customerRows.replaceChildren();
                countryList.replaceChildren();
                customerPrev.hidden = customerNext.hidden = true;
                customerPrev.disabled = customerNext.disabled = customerRefresh.disabled = customerSubscription.disabled = false;
                customerPage = 1;
                customerSubscription.value = 'all';
                ratingsPanel.hidden = true;
                sidebar.hidden = true;
                shell.classList.remove('with-sidebar');
                loginTitle.hidden = false;
                passwordInput.type = 'password';
                passwordToggle.setAttribute('aria-label', 'Show password');
                passwordToggle.setAttribute('aria-pressed', 'false');
                feedbackList.replaceChildren();


                // Hide the dashboard statistics.
                stats.hidden = true;


                // Hide the logout button.
                logoutButton.hidden = true;


                // Show the login form again.
                form.hidden = false;


                // Inform the user that logout succeeded.
                message.textContent = 'Signed out successfully.';



            /*
            =====================================================
            PART 14: HANDLE LOGOUT ERRORS
            =====================================================

            If the logout request fails:

            - Keep the current token in memory.
            - Do not claim that logout succeeded.
            - Display the error message returned by Laravel,
              if available.

            This is important because the server may not have
            successfully revoked the token.
            */


            } catch (error) {

                message.textContent =
                    error.response?.data?.message ??
                    'Could not sign out. Please try again.';


            } finally {

                /*
                Re-enable the logout button after the request finishes.

                This executes whether logout succeeded or failed.
                */


                logoutButton.disabled = false;

            }

        });

    </script>

</body>
</html>
