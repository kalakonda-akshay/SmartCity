let currentPoints = 0;

function login() {
    const role = document.getElementById('role').value;
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('welcome-text').innerText = "Dashboard: " + role.toUpperCase();
}

function reportIssue() {
    const type = document.getElementById('issue-type').value;
    
    // 1. Get Location
    navigator.geolocation.getCurrentPosition((pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        // 2. 3-Day Logic
        const reportDate = new Date();
        const deadline = new Date();
        deadline.setDate(reportDate.getDate() + 3);

        const reportHtml = `
            <div class="card" style="border-left: 5px solid orange;">
                <strong>Category: ${type}</strong><br>
                Status: <span style="color: orange;">Pending (Target: ${deadline.toLocaleDateString()})</span><br>
                Location: ${lat.toFixed(4)}, ${lon.toFixed(4)}<br>
                <b>Label: BEFORE</b> (Photo Uploaded)
                <hr>
                <button onclick="completeTask(this)">Complete (Municipality Only)</button>
            </div>
        `;

        document.getElementById('reports-list').innerHTML = reportHtml + document.getElementById('reports-list').innerHTML;
        
        // SMS Logic for NGO
        if(type === "Food Waste") {
            alert("SMS Notification sent to nearby NGOs via Twilio API!");
        }
    });
}

function completeTask(btn) {
    // 3. Points & After Photo Logic
    btn.parentElement.style.borderLeft = "5px solid green";
    btn.parentElement.innerHTML += `<br><b style="color: green;">Label: AFTER (Resolved)</b>`;
    btn.remove();
    
    // Reward points to Citizen
    currentPoints += 50;
    document.getElementById('user-points').innerText = currentPoints;
    alert("Task Completed! 50 Points awarded to Citizen.");



    // ROLE BASED DASHBOARD
function showDashboard(role, phone) {
    console.log("Login Success! Role:", role); // Debugging line
    
    document.getElementById('auth-ui').classList.add('hidden');
    document.getElementById('dashboard-ui').classList.remove('hidden');
    document.getElementById('welcomeMsg').innerText = role.toUpperCase() + " PORTAL";
    
    localStorage.setItem('userPhone', phone);

    if (role === 'citizen') {
        console.log("Citizen detected, starting camera...");
        document.getElementById('citizen-tools').classList.remove('hidden');
        document.getElementById('pointsTag').classList.remove('hidden');
        
        // Camera start avvakapoina dashboard kanipinchali kabatti try-catch
        startCamera().catch(err => {
            console.error("Camera Error:", err);
            alert("Camera open kaledu, kani nuvvu reports chudachu.");
        });
        
        db.ref('users/' + phone + '/points').on('value', snap => {
            document.getElementById('pointsVal').innerText = snap.val() || 0;
        });
    } else {
        console.log("Municipality detected, loading admin view...");
    }
    
    loadReports(role, phone);
}

// Fixed Camera Function
async function startCamera() {
    const video = document.getElementById('webcam');
    if (!video) return; 

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "environment" }, 
            audio: false 
        });
        video.srcObject = stream;
        console.log("Camera stream started.");
    } catch (err) {
        console.error("Camera Access Error:", err);
        throw err;
    }
}
}