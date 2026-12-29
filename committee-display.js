const SUPABASE_URL = "https://xbucoudvkjeuopqouukj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_TIp4_cdbLq9PygC7Yb5V1w_ttLh8pzW";

const committeeClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

document.addEventListener("DOMContentLoaded", async () => {
    const committeeName = document.body.dataset.committee;
    const tbody = document.getElementById("committeeRows");

    if (!committeeName || !tbody) return;

    const { data, error } = await committeeClient
        .from("committees")
        .select("member_name, designation, role")
        .eq("committee_name", committeeName)
        .eq("is_active", true)
        .order("display_order");

    tbody.innerHTML = "";

    if (error) {
        tbody.innerHTML = "<tr><td colspan='4'>Unable to load committee members.</td></tr>";
        console.error(error);
        return;
    }

    if (!data || data.length === 0) {
        tbody.innerHTML = "<tr><td colspan='4'>No committee members available.</td></tr>";
        return;
    }

    data.forEach((member, index) => {
        const tr = document.createElement("tr");

        [index + 1, member.member_name, member.designation || "", member.role || ""]
            .forEach(value => {
                const td = document.createElement("td");
                td.textContent = value;
                tr.appendChild(td);
            });

        tbody.appendChild(tr);
    });
});
