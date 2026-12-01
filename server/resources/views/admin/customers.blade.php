<section id="admin-customers" aria-labelledby="customers-title" hidden>
    <header class="customer-hero">
        <div>
            <h1 id="customers-title">Customers</h1>
            <p>Saved beauty profiles and skin analysis activity.</p>
        </div>
    </header>
    <div class="customer-metrics" aria-label="Customer totals">
        <div class="customer-metric">
            <div><span>Customer profiles</span><strong id="customer-total">—</strong></div>
            <svg class="customer-metric-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg>
        </div>
        <div class="customer-metric">
            <div><span>Reported countries</span><strong id="customer-country-total">—</strong></div>
            <svg class="customer-metric-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/></svg>
        </div>
        <div class="customer-metric">
            <div><span>Skin analyses</span><strong id="customer-analysis-total">—</strong></div>
            <svg class="customer-metric-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M8 12h8"/><circle cx="12" cy="12" r="2"/></svg>
        </div>
    </div>
    <section class="panel" aria-labelledby="country-title">
        <h2 id="country-title">Skin analyses by country</h2>
        <div class="customer-map-wrap">
            <div class="customer-map-controls" role="group" aria-label="Map zoom">
                <button type="button" id="customer-map-in" aria-label="Zoom in" title="Zoom in">+</button>
                <button type="button" id="customer-map-out" aria-label="Zoom out" title="Zoom out" disabled>−</button>
                <button type="button" id="customer-map-reset" disabled>Reset</button>
            </div>
            <svg id="customer-world-map" viewBox="0 0 900 360" role="group" aria-label="World map of skin analyses"></svg>
        </div>
        <p id="customer-map-note" role="status">Loading country boundaries…</p>
        <small>Boundaries: Natural Earth / World Atlas</small>
        <section class="country-chart" aria-labelledby="country-chart-title">
            <h3 id="country-chart-title">Profiles and analyses by country</h3>
            <div class="country-chart-legend">
                <span class="country-chart-profiles">Profiles</span>
                <span class="country-chart-analyses">Analyses</span>
            </div>
            <p id="country-chart-empty" hidden>No country activity yet.</p>
            <div class="country-chart-scroll" tabindex="0" role="region" aria-labelledby="country-chart-title">
                <ul id="country-list" class="country-list"></ul>
            </div>
        </section>
    </section>
    <section class="panel" aria-labelledby="customer-directory-title">
        <div class="customer-panel-heading">
            <h2 id="customer-directory-title">Customer directory</h2>
            <div class="customer-panel-heading">
                <label for="customer-subscription">Subscription</label>
                <select id="customer-subscription">
                    <option value="all">All customers</option>
                    <option value="active">Active subscriptions</option>
                    <option value="stripe">Active via Stripe</option>
                    <option value="admin">Active via admin</option>
                </select>
                <button id="customer-refresh" type="button">Refresh</button>
            </div>
        </div>
        <p id="customer-status" role="status"></p>
        <div class="customer-table-wrap" tabindex="0" role="region" aria-labelledby="customer-directory-title">
            <table class="customer-table">
                <thead><tr><th scope="col">Customer reference</th><th scope="col">Country</th><th scope="col">Skin analyses</th><th scope="col">Plan</th><th scope="col">Subscription status</th><th scope="col">Source</th><th scope="col">Profile updated</th></tr></thead>
                <tbody id="customer-rows"></tbody>
            </table>
        </div>
        <nav class="admin-pagination" aria-label="Customer pages">
            <button id="customer-prev" type="button" hidden>Previous</button>
            <button id="customer-next" type="button" hidden>Next</button>
        </nav>
    </section>
</section>
