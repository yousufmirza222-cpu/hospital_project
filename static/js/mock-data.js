const mockData = {
  users: [
    { id: 'P001', name: 'Ahmed Khan', email: 'patient@demo.com', password: 'patient123', role: 'patient', age: 34, gender: 'Male', bloodType: 'B+', profilePic: '/static/img/patient_profile_pic.png' },
    { id: 'D001', name: 'Dr. Sarah Malik', email: 'doctor@demo.com', password: 'doctor123', role: 'doctor', specialty: 'Cardiology', profilePic: '/static/img/doctor_profile_pic.png' },
    { id: 'A001', name: 'Admin User', email: 'admin@demo.com', password: 'admin123', role: 'admin', profilePic: '/static/img/admin_profile_pic.png' }
  ],
  patient: {
    vitals: {
      bloodPressure: [
        { date: '2024-03-01', systolic: 125, diastolic: 82 },
        { date: '2024-03-08', systolic: 122, diastolic: 80 },
        { date: '2024-03-15', systolic: 118, diastolic: 78 },
        { date: '2024-03-22', systolic: 120, diastolic: 79 },
        { date: '2024-03-29', systolic: 121, diastolic: 81 }
      ],
      heartRate: [
        { date: '2024-03-01', bpm: 72 }, { date: '2024-03-08', bpm: 70 },
        { date: '2024-03-15', bpm: 75 }, { date: '2024-03-22', bpm: 68 },
        { date: '2024-03-29', bpm: 71 }
      ],
      bloodGlucose: [
        { date: '2024-03-01', level: 95 }, { date: '2024-03-15', level: 92 }, { date: '2024-03-29', level: 98 }
      ]
    },
    appointments: [
      { id: 'APT001', doctor: 'Dr. Sarah Malik', specialty: 'Cardiology', date: '2024-04-12', time: '10:00', status: 'Confirmed' },
      { id: 'APT002', doctor: 'Dr. John Doe', specialty: 'General', date: '2024-05-05', time: '14:30', status: 'Pending' }
    ],
    records: [
      { id: 'REC01', date: '2024-03-29', type: 'Lab Report', diagnosis: 'Annual Blood Work', doctor: 'Dr. John Doe', status: 'Final' },
      { id: 'REC02', date: '2024-02-15', type: 'Prescription', diagnosis: 'Hypertension', doctor: 'Dr. Sarah Malik', status: 'Active' },
      { id: 'REC03', date: '2023-11-10', type: 'Diagnostic', diagnosis: 'ECG', doctor: 'Dr. Sarah Malik', status: 'Reviewed' }
    ],
    alerts: [
      { id: 'ALT1', severity: 'critical', message: 'Blood pressure reading from 03/29 is slightly elevated. Monitor closely.' },
      { id: 'ALT2', severity: 'warning', message: 'Upcoming cardiology appointment in 3 days.' },
      { id: 'ALT3', severity: 'normal', message: 'Recent lab results are normal.' }
    ]
  },
  doctor: {
    patients: [
      { id: 'P001', name: 'Ahmed Khan', age: 34, gender: 'Male', condition: 'Hypertension', lastVisit: '2024-03-29' },
      { id: 'P002', name: 'Fatima Ali', age: 45, gender: 'Female', condition: 'Diabetes', lastVisit: '2024-03-20' },
      { id: 'P003', name: 'Omar Saeed', age: 60, gender: 'Male', condition: 'Cardiac', lastVisit: '2024-03-18' }
    ],
    todaySchedule: [
      { id: 'APT003', time: '09:00', patientName: 'Ali Reza', patientId: 'P004', type: 'Follow-up', status: 'Present' },
      { id: 'APT004', time: '10:30', patientName: 'Zainab Noor', patientId: 'P005', type: 'Consultation', status: 'Pending' },
      { id: 'APT005', time: '11:15', patientName: 'Ahmed Khan', patientId: 'P001', type: 'Routine', status: 'No-Show' }
    ],
    stats: { 
      patientsByCondition: { 'Diabetes': 25, 'Hypertension': 40, 'Cardiac': 15, 'Other': 20 },
      newVsReturning: [
        { month: 'Oct', new: 15, returning: 45 }, { month: 'Nov', new: 12, returning: 50 },
        { month: 'Dec', new: 8, returning: 60 }, { month: 'Jan', new: 20, returning: 55 },
        { month: 'Feb', new: 18, returning: 58 }, { month: 'Mar', new: 22, returning: 62 }
      ]
    }
  },
  allUsers: [
    { id: 'P001', name: 'Ahmed Khan', role: 'patient', email: 'patient@demo.com', status: 'Active', lastLogin: '2024-04-09', profilePic: '/static/img/patient_profile_pic.png' },
    { id: 'D001', name: 'Dr. Sarah Malik', role: 'doctor', email: 'doctor@demo.com', status: 'Active', lastLogin: '2024-04-09', profilePic: '/static/img/doctor_profile_pic.png' },
    { id: 'A001', name: 'Admin User', role: 'admin', email: 'admin@demo.com', status: 'Active', lastLogin: '2024-04-09', profilePic: '/static/img/admin_profile_pic.png' },
    { id: 'P002', name: 'Fatima Ali', role: 'patient', email: 'fatima@demo.com', status: 'Inactive', lastLogin: '2024-01-15' }
  ],
  auditLog: [
    { id: 'LOG01', timestamp: '2024-04-09 09:15:22', type: 'Login', user: 'Admin User', description: 'System sign-in' },
    { id: 'LOG02', timestamp: '2024-04-09 09:20:05', type: 'Data Access', user: 'Dr. Sarah Malik', description: 'Viewed patient record P001' },
    { id: 'LOG03', timestamp: '2024-04-09 09:25:11', type: 'Record Update', user: 'Dr. Sarah Malik', description: 'Updated prescription for P001' },
    { id: 'LOG04', timestamp: '2024-04-09 10:05:40', type: 'Admin Action', user: 'Admin User', description: 'Deactivated user P002' }
  ],
  doctorAvailability: { 
    'D001': { monday: ['09:00','10:00','14:00'], tuesday: ['11:00', '15:00', '16:00'], wednesday: ['09:00', '10:00'] } 
  },
  analytics: {
    diseaseStats: [
      { condition: 'Hypertension', count: 1250 }, { condition: 'Type 2 Diabetes', count: 980 },
      { condition: 'Asthma', count: 750 }, { condition: 'Coronary Artery Disease', count: 420 },
      { condition: 'Osteoarthritis', count: 390 }, { condition: 'Depression', count: 310 },
      { condition: 'COPD', count: 280 }, { condition: 'Chronic Kidney Disease', count: 210 },
      { condition: 'Thyroid Disorders', count: 180 }, { condition: 'Migraine', count: 150 }
    ],
    treatmentOutcomes: [
      { condition: 'Hypertension', recovered: 200, ongoing: 800, referred: 50, other: 30 },
      { condition: 'Diabetes', recovered: 100, ongoing: 700, referred: 60, other: 15 },
      { condition: 'Asthma', recovered: 300, ongoing: 400, referred: 20, other: 10 }
    ],
    hospitalPerformance: [
      { metric: 'Bed Occupancy', current: 85, previous: 80 },
      { metric: 'Staff Ratio', current: 90, previous: 85 },
      { metric: 'Patient Satisfaction', current: 75, previous: 70 },
      { metric: 'Average Wait Time', current: 60, previous: 65 },
      { metric: 'Readmission Rate', current: 40, previous: 45 },
      { metric: 'Cost Efficiency', current: 70, previous: 60 }
    ]
  },
  notifications: [
    { id: 'N1', type: 'critical', title: 'Critical Alert', message: 'Patient P001 blood pressure spike.', timestamp: new Date().toISOString(), read: false },
    { id: 'N2', type: 'warning', title: 'Lab Results', message: 'Abnormal lipid panel for patient P002.', timestamp: new Date(Date.now() - 3600000).toISOString(), read: false },
    { id: 'N3', type: 'info', title: 'System Maint', message: 'Scheduled downtime at 2AM Sunday.', timestamp: new Date(Date.now() - 86400000).toISOString(), read: true }
  ],
  pendingNotes: []
};

// Initialize localStorage if not present
if (!localStorage.getItem('healthMockData') || !JSON.parse(localStorage.getItem('healthMockData')).users[0].profilePic) {
  localStorage.setItem('healthMockData', JSON.stringify(mockData));
}

// Function to get current mock data state from localStorage
function getMockData() {
  return JSON.parse(localStorage.getItem('healthMockData'));
}

// Function to save mock data state to localStorage
function saveMockData(data) {
  localStorage.setItem('healthMockData', JSON.stringify(data));
}
