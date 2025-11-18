import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Users, BookOpen, Mail, Phone, Clock, BarChart3, Settings, Database, Eye, Edit, Trash2, Plus, Download, Upload, Search, Filter, Send, Save, Check, X, GraduationCap, TrendingUp, AlertCircle, CheckCircle, User, LogOut, Home, MessageSquare, PhoneCall, CalendarDays, UserPlus, Target, Workflow, PieChart, FileText, Bell, Menu } from 'lucide-react';

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Utility Functions for Status Classes (moved to top level)
const getStatusClass = (status) => {
  const statusClasses = {
    'new': 'bg-blue-100 text-blue-800',
    'contacted': 'bg-yellow-100 text-yellow-800',
    'qualified': 'bg-green-100 text-green-800',
    'applied': 'bg-purple-100 text-purple-800',
    'enrolled': 'bg-emerald-100 text-emerald-800',
    'rejected': 'bg-red-100 text-red-800',
    'Active': 'bg-green-100 text-green-800',
    'Completed': 'bg-gray-100 text-gray-800',
    'Draft': 'bg-yellow-100 text-yellow-800'
  };
  return statusClasses[status] || 'bg-gray-100 text-gray-800';
};

const getScoreClass = (score) => {
  if (score >= 80) return 'bg-green-500';
  if (score >= 60) return 'bg-yellow-500';
  return 'bg-red-500';
};

const getPriorityClass = (priority) => {
  const priorityClasses = {
    'high': 'bg-red-500',
    'medium': 'bg-yellow-500',
    'low': 'bg-green-500'
  };
  return priorityClasses[priority] || 'bg-gray-500';
};

// API Service Functions
const apiService = {
  // Authentication
  async login(email, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return await response.json();
  },

  async verifyToken() {
    const token = localStorage.getItem('prorecruit_token');
    if (!token) return { success: false };

    const response = await fetch(`${API_BASE_URL}/auth/verify`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return await response.json();
  },

  // Students
  async getStudents(filters = {}) {
    const token = localStorage.getItem('prorecruit_token');
    const queryParams = new URLSearchParams(filters).toString();
    
    const response = await fetch(`${API_BASE_URL}/students?${queryParams}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return await response.json();
  },

  async addStudent(studentData) {
    const token = localStorage.getItem('prorecruit_token');
    const response = await fetch(`${API_BASE_URL}/students`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(studentData)
    });
    return await response.json();
  },

  async updateStudent(id, updates) {
    const token = localStorage.getItem('prorecruit_token');
    const response = await fetch(`${API_BASE_URL}/students/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(updates)
    });
    return await response.json();
  },

  async deleteStudent(id) {
    const token = localStorage.getItem('prorecruit_token');
    const response = await fetch(`${API_BASE_URL}/students/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return await response.json();
  },

  // Dashboard
  async getDashboardStats() {
    const token = localStorage.getItem('prorecruit_token');
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return await response.json();
  },

  // Programs
  async getPrograms() {
    const token = localStorage.getItem('prorecruit_token');
    const response = await fetch(`${API_BASE_URL}/programs`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return await response.json();
  }
};

const ProRecruitCRM = () => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Navigation State
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Data State
  const [students, setStudents] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [stats, setStats] = useState({});
  
  // UI State
  const [notifications, setNotifications] = useState([]);
  const [modals, setModals] = useState({});
  const [loading, setLoading] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editingProgram, setEditingProgram] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [viewingProgram, setViewingProgram] = useState(null);
  const [callingStudent, setCallingStudent] = useState(null);
  
  // Communication State
  const [activeCommTab, setActiveCommTab] = useState('email');
  const [emailData, setEmailData] = useState({
    recipients: [],
    subject: '',
    content: '',
    template: ''
  });
  const [smsData, setSmsData] = useState({
    recipients: [],
    content: '',
    template: ''
  });
  
  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Filter States
  const [filters, setFilters] = useState({
    studentSearch: '',
    statusFilter: '',
    programFilter: '',
    followupSearch: '',
    followupStatusFilter: '',
    followupTypeFilter: '',
    programSearch: '',
    programStatusFilter: '',
    programCategoryFilter: ''
  });

  // Initialize Application
  useEffect(() => {
    initializeApp();
  }, []);

  // Load dashboard stats when students change
  useEffect(() => {
    calculateStats().then(setStats);
  }, [students, followUps]);

  const initializeApp = async () => {
    setAuthLoading(true);
    
    // Check for stored authentication
    const token = localStorage.getItem('prorecruit_token');
    if (token) {
      try {
        const response = await apiService.verifyToken();
        if (response.success) {
          setCurrentUser(response.user);
          setCurrentRole(response.user.role);
          setIsAuthenticated(true);
          await loadDashboardData();
        } else {
          localStorage.removeItem('prorecruit_token');
          localStorage.removeItem('prorecruit_user');
        }
      } catch (error) {
        console.error('Token verification failed:', error);
        localStorage.removeItem('prorecruit_token');
        localStorage.removeItem('prorecruit_user');
      }
    }
    
    setAuthLoading(false);
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load students from API
      const studentsResponse = await apiService.getStudents();
      if (studentsResponse.success) {
        setStudents(studentsResponse.students);
      }

      // Load programs from API
      const programsResponse = await apiService.getPrograms();
      if (programsResponse.success) {
        setPrograms(programsResponse.programs);
      }

      // Load sample data for other features (until we implement their APIs)
      loadSampleData();

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      showNotification('Error loading data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    // Sample Students Data if none from API
    if (students.length === 0) {
      const sampleStudents = [
        {
          id: 1,
          name: "John Smith",
          email: "john.smith@email.com",
          phone: "555-0123",
          program: "Web Development",
          status: "new",
          source: "Website",
          score: 85,
          lastContact: "2024-08-20",
          notes: "Very interested, toured campus"
        },
        {
          id: 2,
          name: "Sarah Johnson",
          email: "sarah.j@email.com",
          phone: "555-0124",
          program: "Data Science",
          status: "qualified",
          source: "Referral",
          score: 92,
          lastContact: "2024-08-19",
          notes: "Needs financial aid information"
        },
        {
          id: 3,
          name: "Mike Davis",
          email: "mike.d@email.com",
          phone: "555-0125",
          program: "Cybersecurity",
          status: "enrolled",
          source: "Social Media",
          score: 78,
          lastContact: "2024-08-21",
          notes: "Enrolled for September cohort"
        }
      ];
      setStudents(sampleStudents);
    }

    // Sample Follow-ups
    const sampleFollowUps = [
      {
        id: 1,
        studentId: 1,
        studentName: "John Smith",
        type: "call",
        dueDate: new Date().toISOString(),
        status: "pending",
        notes: "Initial follow-up call",
        priority: "high"
      },
      {
        id: 2,
        studentId: 2,
        studentName: "Sarah Johnson",
        type: "email",
        dueDate: new Date(Date.now() + 24*60*60*1000).toISOString(),
        status: "pending",
        notes: "Send program details",
        priority: "medium"
      }
    ];

    // Sample Programs Data if none from API
    if (programs.length === 0) {
      const samplePrograms = [
        {
          id: 1,
          name: "Web Development Bootcamp",
          duration: "24 weeks",
          cost: "$12,500",
          status: "Active",
          category: "Technology",
          description: "Full-stack web development with React, Node.js, and databases",
          capacity: 25,
          enrolled: 18,
          startDate: "2024-01-15",
          instructor: "Sarah Johnson",
          certificationOffered: true
        },
        {
          id: 2,
          name: "Data Science & Analytics",
          duration: "20 weeks",
          cost: "$14,000",
          status: "Active",
          category: "Technology",
          description: "Python, machine learning, and data visualization",
          capacity: 20,
          enrolled: 15,
          startDate: "2024-02-01",
          instructor: "Dr. Michael Chen",
          certificationOffered: true
        },
        {
          id: 3,
          name: "Cybersecurity Specialist",
          duration: "18 weeks",
          cost: "$11,800",
          status: "Active",
          category: "Technology",
          description: "Network security, ethical hacking, and compliance",
          capacity: 15,
          enrolled: 12,
          startDate: "2024-03-01",
          instructor: "James Wilson",
          certificationOffered: true
        },
        {
          id: 4,
          name: "Digital Marketing Pro",
          duration: "16 weeks",
          cost: "$8,500",
          status: "Active",
          category: "Business",
          description: "SEO, social media, PPC, and analytics",
          capacity: 30,
          enrolled: 22,
          startDate: "2024-01-22",
          instructor: "Emily Rodriguez",
          certificationOffered: true
        },
        {
          id: 5,
          name: "Medical Assistant",
          duration: "12 weeks",
          cost: "$9,200",
          status: "Active",
          category: "Healthcare",
          description: "Clinical and administrative medical assistant training",
          capacity: 20,
          enrolled: 16,
          startDate: "2024-02-15",
          instructor: "Dr. Lisa Park",
          certificationOffered: true
        },
        {
          id: 6,
          name: "HVAC Technician",
          duration: "14 weeks",
          cost: "$10,500",
          status: "Draft",
          category: "Trade",
          description: "Heating, ventilation, air conditioning systems",
          capacity: 18,
          enrolled: 0,
          startDate: "2024-04-01",
          instructor: "Robert Martinez",
          certificationOffered: true
        }
      ];
      setPrograms(samplePrograms);
    }

    // Sample Templates
    const sampleTemplates = [
      { id: 1, name: "Welcome Email", type: "Email", subject: "Welcome to our program!", usage: 25 },
      { id: 2, name: "Follow-up Email", type: "Email", subject: "Following up on your interest", usage: 18 },
      { id: 3, name: "Welcome SMS", type: "SMS", content: "Welcome! We're excited to help you start your journey.", usage: 32 },
      { id: 4, name: "Reminder SMS", type: "SMS", content: "Friendly reminder about your appointment.", usage: 14 }
    ];

    // Sample Campaigns
    const sampleCampaigns = [
      { id: 1, name: "Q3 Lead Nurture", status: "Active", recipients: 150, sent: 150, openRate: "24.5%", clickRate: "3.2%" },
      { id: 2, name: "Program Launch", status: "Completed", recipients: 89, sent: 89, openRate: "31.2%", clickRate: "5.1%" },
      { id: 3, name: "Re-engagement", status: "Draft", recipients: 45, sent: 0, openRate: "-", clickRate: "-" }
    ];

    setFollowUps(sampleFollowUps);
    setTemplates(sampleTemplates);
    setCampaigns(sampleCampaigns);
  };

  // Authentication Functions
  const handleLogin = async (email, password) => {
    try {
      setLoading(true);
      
      const response = await apiService.login(email, password);
      
      if (response.success) {
        localStorage.setItem('prorecruit_token', response.token);
        localStorage.setItem('prorecruit_user', JSON.stringify(response.user));
        
        setCurrentUser(response.user);
        setCurrentRole(response.user.role);
        setIsAuthenticated(true);
        
        showNotification(`Welcome back, ${response.user.name}!`, 'success');
        
        // Load dashboard data
        await loadDashboardData();
        
        return true;
      } else {
        showNotification(response.error || 'Invalid credentials', 'error');
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      showNotification('Network error. Please check if backend is running.', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentRole(null);
    setIsAuthenticated(false);
    localStorage.removeItem('prorecruit_token');
    localStorage.removeItem('prorecruit_user');
    showNotification('Logged out successfully', 'info');
  };

  // Utility Functions
  const showNotification = (message, type = 'info', duration = 3000) => {
    const id = Date.now();
    const newNotification = { id, message, type };
    setNotifications(prev => [...prev, newNotification]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, duration);
  };

  const openModal = (modalName) => {
    setModals(prev => ({ ...prev, [modalName]: true }));
  };

  const closeModal = (modalName) => {
    setModals(prev => ({ ...prev, [modalName]: false }));
  };

  // Data Management Functions
  const addStudent = async (studentData) => {
    try {
      setLoading(true);
      
      const response = await apiService.addStudent(studentData);
      
      if (response.success) {
        setStudents(prev => [response.student, ...prev]);
        showNotification('Student added successfully!', 'success');
      } else {
        showNotification(response.error || 'Failed to add student', 'error');
      }
    } catch (error) {
      console.error('Error adding student:', error);
      showNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateStudent = async (id, updates) => {
    try {
      const response = await apiService.updateStudent(id, updates);
      
      if (response.success) {
        setStudents(prev => prev.map(student => 
          student.id === id ? { ...student, ...updates } : student
        ));
        showNotification('Student updated successfully!', 'success');
      } else {
        showNotification(response.error || 'Failed to update student', 'error');
      }
    } catch (error) {
      console.error('Error updating student:', error);
      showNotification('Network error. Please try again.', 'error');
    }
  };

  const deleteStudent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return;
    }

    try {
      const response = await apiService.deleteStudent(id);
      
      if (response.success) {
        setStudents(prev => prev.filter(student => student.id !== id));
        showNotification('Student deleted successfully!', 'success');
      } else {
        showNotification(response.error || 'Failed to delete student', 'error');
      }
    } catch (error) {
      console.error('Error deleting student:', error);
      showNotification('Network error. Please try again.', 'error');
    }
  };

  // Program Management Functions
  const addProgram = (programData) => {
    const newProgram = {
      id: Date.now(),
      ...programData,
      enrolled: 0,
      createdAt: new Date().toISOString()
    };
    
    setPrograms(prev => [newProgram, ...prev]);
    showNotification('Program added successfully!', 'success');
  };

  const updateProgram = (id, updates) => {
    setPrograms(prev => prev.map(program => 
      program.id === id ? { ...program, ...updates } : program
    ));
    showNotification('Program updated successfully!', 'success');
  };

  const deleteProgram = (id) => {
    if (!window.confirm('Are you sure you want to delete this program?')) {
      return;
    }
    
    setPrograms(prev => prev.filter(program => program.id !== id));
    showNotification('Program deleted successfully!', 'success');
  };

  // Statistics Calculations (combining real data with sample data)
  const calculateStats = async () => {
    try {
      const response = await apiService.getDashboardStats();
      if (response.success) {
        return {
          ...response.stats,
          // Add sample data for features not yet implemented
          pendingFollowups: followUps.filter(f => f.status === 'pending').length,
          todayFollowups: followUps.filter(f => 
            new Date(f.dueDate).toDateString() === new Date().toDateString() && f.status === 'pending'
          ).length,
          overdueFollowups: followUps.filter(f => 
            new Date(f.dueDate) < new Date() && f.status === 'pending'
          ).length
        };
      }
    } catch (error) {
      console.error('Error calculating stats:', error);
    }
    
    // Fallback to local calculations
    return {
      totalStudents: students.length,
      newLeads: students.filter(s => s.status === 'new').length,
      qualified: students.filter(s => s.status === 'qualified').length,
      enrolled: students.filter(s => s.status === 'enrolled').length,
      pendingFollowups: followUps.filter(f => f.status === 'pending').length,
      todayFollowups: followUps.filter(f => 
        new Date(f.dueDate).toDateString() === new Date().toDateString() && f.status === 'pending'
      ).length,
      overdueFollowups: followUps.filter(f => 
        new Date(f.dueDate) < new Date() && f.status === 'pending'
      ).length
    };
  };

  // Filter Functions
  const getFilteredStudents = () => {
    return students.filter(student => {
      const matchesSearch = student.name.toLowerCase().includes(filters.studentSearch.toLowerCase()) || 
                          student.email.toLowerCase().includes(filters.studentSearch.toLowerCase());
      const matchesStatus = !filters.statusFilter || student.status === filters.statusFilter;
      const matchesProgram = !filters.programFilter || student.program === filters.programFilter;
      
      return matchesSearch && matchesStatus && matchesProgram;
    });
  };

  const getFilteredFollowUps = () => {
    return followUps.filter(followup => {
      const matchesSearch = followup.studentName.toLowerCase().includes(filters.followupSearch.toLowerCase()) ||
                          followup.notes.toLowerCase().includes(filters.followupSearch.toLowerCase());
      const matchesStatus = !filters.followupStatusFilter || followup.status === filters.followupStatusFilter;
      const matchesType = !filters.followupTypeFilter || followup.type === filters.followupTypeFilter;
      
      return matchesSearch && matchesStatus && matchesType;
    });
  };

  // Show loading screen during initial auth check
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center">
        <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-8 text-center">
          <GraduationCap className="w-16 h-16 mx-auto text-indigo-600 mb-4 animate-pulse" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">ProRecruit CRM</h1>
          <p className="text-gray-600">Connecting to database...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, show login screen
  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} loading={loading} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg">
        <div className="px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-md hover:bg-white/10"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-3">
              <GraduationCap className="w-8 h-8" />
              <div>
                <h1 className="text-xl font-bold">ProRecruit CRM</h1>
                <p className="text-sm opacity-90">Enterprise v12 - Database Connected ✅</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm">{currentUser?.name}</span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClass('new')}`}>
              {currentRole?.charAt(0).toUpperCase() + currentRole?.slice(1)}
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-white/10"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'w-64' : 'w-0'} lg:w-64 bg-white shadow-lg transition-all duration-300 overflow-hidden`}>
          <nav className="p-4 space-y-2">
            <SidebarItem
              icon={Home}
              label="Dashboard"
              active={activePage === 'dashboard'}
              onClick={() => setActivePage('dashboard')}
            />
            <SidebarItem
              icon={Users}
              label="Students"
              active={activePage === 'students'}
              onClick={() => setActivePage('students')}
            />
            <SidebarItem
              icon={BookOpen}
              label="Programs"
              active={activePage === 'programs'}
              onClick={() => setActivePage('programs')}
            />
            <SidebarItem
              icon={MessageSquare}
              label="Communication"
              active={activePage === 'communication'}
              onClick={() => setActivePage('communication')}
            />
            <SidebarItem
              icon={PhoneCall}
              label="Call Scripts"
              active={activePage === 'callscripts'}
              onClick={() => setActivePage('callscripts')}
            />
            <SidebarItem
              icon={CalendarDays}
              label="Calendar"
              active={activePage === 'calendar'}
              onClick={() => setActivePage('calendar')}
            />
            <SidebarItem
              icon={Clock}
              label="Follow-ups"
              active={activePage === 'followups'}
              onClick={() => setActivePage('followups')}
            />
            <SidebarItem
              icon={BarChart3}
              label="Analytics"
              active={activePage === 'analytics'}
              onClick={() => setActivePage('analytics')}
            />
            <SidebarItem
              icon={Workflow}
              label="Workflows"
              active={activePage === 'workflows'}
              onClick={() => setActivePage('workflows')}
            />
            <SidebarItem
              icon={Database}
              label="Data Management"
              active={activePage === 'datamanagement'}
              onClick={() => setActivePage('datamanagement')}
            />
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {loading && (
            <div className="fixed top-0 left-0 right-0 bg-blue-500 text-white text-center py-2 z-50">
              Loading...
            </div>
          )}

          {activePage === 'dashboard' && (
            <DashboardPage 
              stats={stats} 
              students={students}
              onNavigate={setActivePage}
              onOpenModal={openModal}
            />
          )}
          
          {activePage === 'students' && (
            <StudentsPage 
              students={getFilteredStudents()}
              filters={filters}
              onFiltersChange={setFilters}
              onAddStudent={addStudent}
              onUpdateStudent={updateStudent}
              onDeleteStudent={deleteStudent}
              onOpenModal={openModal}
              onViewStudent={(student) => {
                setViewingStudent(student);
                openModal('viewStudent');
              }}
              onEditStudent={(student) => {
                setEditingStudent(student);
                openModal('editStudent');
              }}
              onCallStudent={(student) => {
                setCallingStudent(student);
                openModal('callStudent');
              }}
            />
          )}
          
          {activePage === 'programs' && (
            <ProgramsPage 
              programs={programs}
              onOpenModal={openModal}
              onAddProgram={addProgram}
              onUpdateProgram={updateProgram}
              onDeleteProgram={deleteProgram}
              onViewProgram={(program) => {
                setViewingProgram(program);
                openModal('viewProgram');
              }}
              onEditProgram={(program) => {
                setEditingProgram(program);
                openModal('editProgram');
              }}
            />
          )}
          
          {activePage === 'communication' && (
            <CommunicationPage 
              activeTab={activeCommTab}
              onTabChange={setActiveCommTab}
              emailData={emailData}
              smsData={smsData}
              templates={templates}
              campaigns={campaigns}
              onEmailChange={setEmailData}
              onSMSChange={setSmsData}
            />
          )}
          
          {activePage === 'callscripts' && <CallScriptsPage />}
          
          {activePage === 'calendar' && (
            <CalendarPage 
              currentDate={currentDate}
              onDateChange={setCurrentDate}
              appointments={appointments}
            />
          )}
          
          {activePage === 'followups' && (
            <FollowupsPage 
              followUps={getFilteredFollowUps()}
              stats={stats}
              filters={filters}
              onFiltersChange={setFilters}
            />
          )}
          
          {activePage === 'analytics' && <AnalyticsPage stats={stats} students={students} />}
          
          {activePage === 'workflows' && <WorkflowsPage />}
          
          {activePage === 'datamanagement' && <DataManagementPage />}
        </main>
      </div>

      {/* Notifications */}
      <NotificationContainer notifications={notifications} />

      {/* Modals */}
      {modals.addStudent && (
        <AddStudentModal
          onClose={() => closeModal('addStudent')}
          onAdd={addStudent}
        />
      )}
      
      {modals.addProgram && (
        <AddProgramModal
          onClose={() => closeModal('addProgram')}
          onAdd={addProgram}
        />
      )}

      {modals.viewStudent && viewingStudent && (
        <ViewStudentModal
          student={viewingStudent}
          onClose={() => {
            closeModal('viewStudent');
            setViewingStudent(null);
          }}
          onEdit={(student) => {
            closeModal('viewStudent');
            setEditingStudent(student);
            openModal('editStudent');
          }}
        />
      )}

      {modals.editStudent && editingStudent && (
        <EditStudentModal
          student={editingStudent}
          onClose={() => {
            closeModal('editStudent');
            setEditingStudent(null);
          }}
          onSave={(updatedStudent) => {
            updateStudent(editingStudent.id, updatedStudent);
            closeModal('editStudent');
            setEditingStudent(null);
          }}
        />
      )}

      {modals.callStudent && callingStudent && (
        <CallStudentModal
          student={callingStudent}
          onClose={() => {
            closeModal('callStudent');
            setCallingStudent(null);
          }}
          onComplete={(callData) => {
            showNotification(`Call with ${callingStudent.name} logged successfully`, 'success');
            closeModal('callStudent');
            setCallingStudent(null);
          }}
        />
      )}

      {modals.viewProgram && viewingProgram && (
        <ViewProgramModal
          program={viewingProgram}
          onClose={() => {
            closeModal('viewProgram');
            setViewingProgram(null);
          }}
          onEdit={(program) => {
            closeModal('viewProgram');
            setEditingProgram(program);
            openModal('editProgram');
          }}
        />
      )}

      {modals.editProgram && editingProgram && (
        <EditProgramModal
          program={editingProgram}
          onClose={() => {
            closeModal('editProgram');
            setEditingProgram(null);
          }}
          onSave={(updatedProgram) => {
            updateProgram(editingProgram.id, updatedProgram);
            closeModal('editProgram');
            setEditingProgram(null);
          }}
        />
      )}
    </div>
  );
};

// Enhanced Student Row Component with Working Actions
const StudentRow = ({ student, onUpdate, onDelete, onView, onCall, onEdit }) => (
  <tr className="hover:bg-gray-50">
    <td className="px-6 py-4">
      <div>
        <div className="text-sm font-medium text-gray-900">{student.name}</div>
        <div className="text-sm text-gray-500">{student.source}</div>
      </div>
    </td>
    <td className="px-6 py-4">
      <div>
        <div className="text-sm text-gray-900">{student.email}</div>
        <div className="text-sm text-gray-500">{student.phone}</div>
      </div>
    </td>
    <td className="px-6 py-4 text-sm text-gray-900">{student.program}</td>
    <td className="px-6 py-4">
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(student.status)}`}>
        {student.status}
      </span>
    </td>
    <td className="px-6 py-4">
      <div className="flex items-center space-x-2">
        <div className={`w-8 h-8 rounded-full ${getScoreClass(student.score)} flex items-center justify-center text-white text-xs font-bold`}>
          {student.score}
        </div>
      </div>
    </td>
    <td className="px-6 py-4 text-sm text-gray-500">
      {new Date(student.lastContact).toLocaleDateString()}
    </td>
    <td className="px-6 py-4">
      <div className="flex items-center space-x-2">
        <button 
          onClick={() => onView(student)}
          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors duration-200"
          title="View Details"
        >
          <Eye className="w-4 h-4" />
        </button>
        <button 
          onClick={() => onCall(student)}
          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200"
          title="Call Student"
        >
          <Phone className="w-4 h-4" />
        </button>
        <button 
          onClick={() => onEdit(student)}
          className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors duration-200"
          title="Edit Student"
        >
          <Edit className="w-4 h-4" />
        </button>
        <button 
          onClick={() => onDelete(student.id)}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
          title="Delete Student"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </td>
  </tr>
);

// Enhanced Program Row Component with Working Actions
const ProgramRow = ({ program, onUpdate, onDelete, onView, onEdit, onViewStudents }) => {
  const enrollmentPercentage = Math.round((program.enrolled / program.capacity) * 100);
  
  const getEnrollmentColor = (percentage) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4">
        <div>
          <div className="text-sm font-medium text-gray-900">{program.name}</div>
          <div className="text-sm text-gray-500">{program.description}</div>
          <div className="text-xs text-gray-400 mt-1">Instructor: {program.instructor}</div>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
          program.category === 'Technology' ? 'bg-blue-100 text-blue-800' :
          program.category === 'Business' ? 'bg-green-100 text-green-800' :
          program.category === 'Healthcare' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {program.category}
        </span>
      </td>
      <td className="px-6 py-4 text-sm text-gray-900">{program.duration}</td>
      <td className="px-6 py-4 text-sm font-medium text-gray-900">{program.cost}</td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="flex-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">{program.enrolled}/{program.capacity}</span>
              <span className="text-gray-500">{enrollmentPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
              <div 
                className={`h-2 rounded-full ${getEnrollmentColor(enrollmentPercentage)}`}
                style={{ width: `${enrollmentPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(program.status)}`}>
          {program.status}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => onView(program)}
            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors duration-200" 
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onEdit(program)}
            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200" 
            title="Edit Program"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onViewStudents(program)}
            className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors duration-200" 
            title="View Students"
          >
            <Users className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onDelete(program.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200" 
            title="Delete Program"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

// View Student Modal Component
const ViewStudentModal = ({ student, onClose, onEdit }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Student Details</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Student Photo */}
            <div className="flex flex-col items-center">
              <div className="w-32 h-32 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4">
                {student.name.charAt(0)}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 text-center">{student.name}</h2>
              <span className={`px-4 py-2 rounded-full text-sm font-medium mt-2 ${getStatusClass(student.status)}`}>
                {student.status}
              </span>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 border-b pb-2">Contact Information</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-gray-900">{student.email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="text-gray-900">{student.phone}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <BookOpen className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Program Interest</p>
                    <p className="text-gray-900">{student.program}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Student Metrics */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 border-b pb-2">Student Metrics</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Lead Score</span>
                  <div className="flex items-center space-x-2">
                    <div className={`w-8 h-8 rounded-full ${getScoreClass(student.score)} flex items-center justify-center text-white text-sm font-bold`}>
                      {student.score}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Lead Source</span>
                  <span className="text-gray-900">{student.source}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Last Contact</span>
                  <span className="text-gray-900">{new Date(student.lastContact).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes Section */}
          <div className="mt-6">
            <h4 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Notes & History</h4>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700">{student.notes || 'No notes available'}</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-6 flex justify-between items-center">
            <div className="flex space-x-3">
              <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200">
                <Phone className="w-4 h-4" />
                <span>Call Student</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200">
                <Mail className="w-4 h-4" />
                <span>Send Email</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200">
                <MessageSquare className="w-4 h-4" />
                <span>Send SMS</span>
              </button>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => onEdit(student)}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
              >
                <Edit className="w-4 h-4" />
                <span>Edit Student</span>
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Edit Student Modal Component
const EditStudentModal = ({ student, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: student.name,
    email: student.email,
    phone: student.phone,
    program: student.program,
    status: student.status,
    source: student.source,
    notes: student.notes || ''
  });

  const handleSubmit = () => {
    if (!formData.name || !formData.email) {
      alert('Please fill in required fields');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Edit Student</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Program Interest</label>
              <select
                value={formData.program}
                onChange={(e) => setFormData(prev => ({ ...prev, program: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="Web Development">Web Development</option>
                <option value="Data Science">Data Science</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Digital Marketing">Digital Marketing</option>
                <option value="Medical Assistant">Medical Assistant</option>
                <option value="HVAC Technician">HVAC Technician</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="applied">Applied</option>
                <option value="enrolled">Enrolled</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Lead Source</label>
              <select
                value={formData.source}
                onChange={(e) => setFormData(prev => ({ ...prev, source: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="Website">Website</option>
                <option value="Social Media">Social Media</option>
                <option value="Referral">Referral</option>
                <option value="Job Fair">Job Fair</option>
                <option value="Google Ads">Google Ads</option>
                <option value="Facebook Ad">Facebook Ad</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
            <textarea
              rows={4}
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end space-x-4 pt-6">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Call Student Modal Component
const CallStudentModal = ({ student, onClose, onComplete }) => {
  const [callData, setCallData] = useState({
    outcome: '',
    duration: '',
    notes: '',
    followUpRequired: false,
    followUpDate: '',
    nextAction: ''
  });

  const handleSubmit = () => {
    if (!callData.outcome) {
      alert('Please select call outcome');
      return;
    }
    onComplete(callData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Call Log - {student.name}</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Student Info */}
          <div className="bg-indigo-50 p-4 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                {student.name.charAt(0)}
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">{student.name}</h4>
                <p className="text-sm text-gray-600">{student.phone} | {student.email}</p>
                <p className="text-sm text-gray-600">Program: {student.program}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Call Outcome *</label>
              <select
                value={callData.outcome}
                onChange={(e) => setCallData(prev => ({ ...prev, outcome: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select outcome...</option>
                <option value="answered-interested">Answered - Interested</option>
                <option value="answered-not-interested">Answered - Not Interested</option>
                <option value="voicemail">Left Voicemail</option>
                <option value="no-answer">No Answer</option>
                <option value="busy">Busy Signal</option>
                <option value="wrong-number">Wrong Number</option>
                <option value="scheduled-appointment">Scheduled Appointment</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Call Duration (minutes)</label>
              <input
                type="number"
                value={callData.duration}
                onChange={(e) => setCallData(prev => ({ ...prev, duration: e.target.value }))}
                placeholder="e.g., 5"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Call Notes</label>
            <textarea
              rows={4}
              value={callData.notes}
              onChange={(e) => setCallData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="What was discussed? Student's concerns, interests, questions..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="followUpRequired"
              checked={callData.followUpRequired}
              onChange={(e) => setCallData(prev => ({ ...prev, followUpRequired: e.target.checked }))}
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="followUpRequired" className="ml-2 text-sm text-gray-700">
              Follow-up required
            </label>
          </div>

          {callData.followUpRequired && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Follow-up Date</label>
                <input
                  type="date"
                  value={callData.followUpDate}
                  onChange={(e) => setCallData(prev => ({ ...prev, followUpDate: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Next Action</label>
                <select
                  value={callData.nextAction}
                  onChange={(e) => setCallData(prev => ({ ...prev, nextAction: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Select action...</option>
                  <option value="call">Phone Call</option>
                  <option value="email">Send Email</option>
                  <option value="sms">Send SMS</option>
                  <option value="appointment">Schedule Appointment</option>
                  <option value="tour">Campus Tour</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-4 pt-6">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200"
            >
              Save Call Log
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// View Program Modal Component  
const ViewProgramModal = ({ program, onClose, onEdit }) => {
  const enrollmentPercentage = Math.round((program.enrolled / program.capacity) * 100);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Program Details</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Program Overview */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{program.name}</h2>
                <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium mt-2 ${getStatusClass(program.status)}`}>
                  {program.status}
                </span>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Description</h4>
                <p className="text-gray-700">{program.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Category</h4>
                  <p className="text-gray-900">{program.category}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Duration</h4>
                  <p className="text-gray-900">{program.duration}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Cost</h4>
                  <p className="text-gray-900 font-semibold">{program.cost}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Instructor</h4>
                  <p className="text-gray-900">{program.instructor}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Start Date</h4>
                  <p className="text-gray-900">{new Date(program.startDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Certification</h4>
                  <p className="text-gray-900">{program.certificationOffered ? 'Yes' : 'No'}</p>
                </div>
              </div>
            </div>

            {/* Enrollment Stats */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 border-b pb-2">Enrollment</h4>
              
              <div className="bg-gray-50 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-indigo-600">{program.enrolled}</div>
                <div className="text-sm text-gray-600">Students Enrolled</div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Capacity</span>
                  <span className="font-semibold">{program.capacity}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Available Spots</span>
                  <span className="font-semibold">{program.capacity - program.enrolled}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Enrollment Rate</span>
                  <span className="font-semibold">{enrollmentPercentage}%</span>
                </div>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full ${
                    enrollmentPercentage >= 90 ? 'bg-red-500' :
                    enrollmentPercentage >= 70 ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}
                  style={{ width: `${enrollmentPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex justify-between items-center pt-6 border-t">
            <div className="flex space-x-3">
              <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200">
                <Users className="w-4 h-4" />
                <span>View Students</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200">
                <Calendar className="w-4 h-4" />
                <span>Schedule</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200">
                <BarChart3 className="w-4 h-4" />
                <span>Analytics</span>
              </button>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => onEdit(program)}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
              >
                <Edit className="w-4 h-4" />
                <span>Edit Program</span>
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Edit Program Modal Component
const EditProgramModal = ({ program, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: program.name,
    description: program.description,
    duration: program.duration,
    cost: program.cost,
    category: program.category,
    capacity: program.capacity,
    instructor: program.instructor,
    startDate: program.startDate,
    status: program.status,
    certificationOffered: program.certificationOffered
  });

  const handleSubmit = () => {
    if (!formData.name || !formData.duration || !formData.cost || !formData.category) {
      alert('Please fill in required fields');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Edit Program</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Program Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="Technology">Technology</option>
                <option value="Business">Business</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Trade">Trade</option>
                <option value="Arts">Arts & Design</option>
                <option value="Education">Education</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Duration *</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cost *</label>
              <input
                type="text"
                value={formData.cost}
                onChange={(e) => setFormData(prev => ({ ...prev, cost: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Capacity</label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Instructor</label>
              <input
                type="text"
                value={formData.instructor}
                onChange={(e) => setFormData(prev => ({ ...prev, instructor: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
            <div className="flex items-center pt-8">
              <input
                type="checkbox"
                id="editCertification"
                checked={formData.certificationOffered}
                onChange={(e) => setFormData(prev => ({ ...prev, certificationOffered: e.target.checked }))}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="editCertification" className="ml-2 text-sm text-gray-700">
                Certification offered upon completion
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Add existing placeholder components and all other components from the original file
// Continue with all your existing components (these remain unchanged)
const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg' 
        : 'text-gray-600 hover:bg-gray-100'
    }`}
  >
    <Icon className="w-5 h-5" />
    <span className="font-medium">{label}</span>
  </button>
);

const LoginScreen = ({ onLogin, loading }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleSubmit = () => {
    if (!formData.email || !formData.password) {
      return;
    }
    onLogin(formData.email, formData.password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <GraduationCap className="w-16 h-16 mx-auto text-indigo-600 mb-4" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            ProRecruit
          </h1>
          <p className="text-gray-600 mt-2">Enterprise CRM Version 12</p>
          <div className="inline-flex items-center mt-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
            <CheckCircle className="w-4 h-4 mr-1" />
            Database Connected
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              disabled={loading}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm font-medium text-gray-700 mb-2">Demo Accounts:</p>
          <div className="text-xs text-gray-600 space-y-1">
            <p>Admin: admin@prorecruit.com / admin123</p>
            <p>Manager: manager@prorecruit.com / manager123</p>
            <p>Recruiter: recruiter@prorecruit.com / recruit123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const DashboardPage = ({ stats, students, onNavigate, onOpenModal }) => {
  const recentActivity = [
    "New student registered via database connection",
    "Follow-up call completed with lead",
    "Email campaign sent to qualified leads",
    "Student enrolled and saved to MySQL database"
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome to ProRecruit CRM Enterprise - Database Connected!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Students"
          value={stats.totalStudents || 0}
          icon={Users}
          color="bg-blue-500"
        />
        <StatCard
          title="New Leads"
          value={stats.newLeads || 0}
          icon={UserPlus}
          color="bg-green-500"
        />
        <StatCard
          title="Enrolled"
          value={stats.enrolled || 0}
          icon={GraduationCap}
          color="bg-purple-500"
        />
        <StatCard
          title="Pending Follow-ups"
          value={stats.pendingFollowups || 0}
          icon={Clock}
          color="bg-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickActionButton
          icon={UserPlus}
          label="Add New Student"
          onClick={() => {
            onNavigate('students');
            onOpenModal('addStudent');
          }}
        />
        <QuickActionButton
          icon={Mail}
          label="Send Email Campaign"
          onClick={() => onNavigate('communication')}
        />
        <QuickActionButton
          icon={Calendar}
          label="Schedule Meeting"
          onClick={() => onNavigate('calendar')}
        />
        <QuickActionButton
          icon={BarChart3}
          label="View Reports"
          onClick={() => onNavigate('analytics')}
        />
      </div>

      <div className="bg-white rounded-xl shadow-lg">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg">
                <Clock className="w-5 h-5 text-indigo-500" />
                <span className="text-gray-700">{activity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StudentsPage = ({ students, filters, onFiltersChange, onAddStudent, onUpdateStudent, onDeleteStudent, onOpenModal, onViewStudent, onEditStudent, onCallStudent }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Management</h1>
          <p className="text-gray-600 mt-2">Manage your student database and leads - Connected to MySQL</p>
        </div>
        <button
          onClick={() => onOpenModal('addStudent')}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Student</span>
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Students</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search students..."
                value={filters.studentSearch}
                onChange={(e) => onFiltersChange(prev => ({ ...prev, studentSearch: e.target.value }))}
                className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filters.statusFilter}
              onChange={(e) => onFiltersChange(prev => ({ ...prev, statusFilter: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="applied">Applied</option>
              <option value="enrolled">Enrolled</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Program</label>
            <select
              value={filters.programFilter}
              onChange={(e) => onFiltersChange(prev => ({ ...prev, programFilter: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Programs</option>
              <option value="Web Development">Web Development</option>
              <option value="Data Science">Data Science</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="Digital Marketing">Digital Marketing</option>
            </select>
          </div>
          <div className="flex items-end space-x-2">
            <button className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Program
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Last Contact
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map((student) => (
                <StudentRow 
                  key={student.id} 
                  student={student} 
                  onUpdate={onUpdateStudent}
                  onDelete={onDeleteStudent}
                  onView={onViewStudent}
                  onCall={onCallStudent}
                  onEdit={onEditStudent}
                />
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                    No students found. Add your first student to get started!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ProgramsPage = ({ programs, onOpenModal, onAddProgram, onUpdateProgram, onDeleteProgram, onViewProgram, onEditProgram }) => {
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    category: ''
  });

  const getFilteredPrograms = () => {
    return programs.filter(program => {
      const matchesSearch = program.name.toLowerCase().includes(filters.search.toLowerCase()) ||
                          program.description.toLowerCase().includes(filters.search.toLowerCase());
      const matchesStatus = !filters.status || program.status === filters.status;
      const matchesCategory = !filters.category || program.category === filters.category;
      
      return matchesSearch && matchesStatus && matchesCategory;
    });
  };

  const filteredPrograms = getFilteredPrograms();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Programs Management</h1>
          <p className="text-gray-600 mt-2">Manage your educational programs and courses</p>
        </div>
        <button
          onClick={() => onOpenModal('addProgram')}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Program</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Programs</p>
              <p className="text-2xl font-bold text-blue-700">{programs.length}</p>
            </div>
            <BookOpen className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-green-50 p-6 rounded-xl border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Active Programs</p>
              <p className="text-2xl font-bold text-green-700">{programs.filter(p => p.status === 'Active').length}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-purple-50 p-6 rounded-xl border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Total Enrolled</p>
              <p className="text-2xl font-bold text-purple-700">{programs.reduce((total, p) => total + p.enrolled, 0)}</p>
            </div>
            <Users className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        
        <div className="bg-orange-50 p-6 rounded-xl border border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Avg. Enrollment</p>
              <p className="text-2xl font-bold text-orange-700">{programs.length > 0 ? Math.round(programs.reduce((total, p) => total + (p.enrolled / p.capacity * 100), 0) / programs.length) : 0}%</p>
            </div>
            <TrendingUp className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Programs</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search programs..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Categories</option>
              <option value="Technology">Technology</option>
              <option value="Business">Business</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Trade">Trade</option>
            </select>
          </div>
          
          <div className="flex items-end space-x-2">
            <button className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Program
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Cost
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Enrollment
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPrograms.map((program) => (
                <ProgramRow 
                  key={program.id} 
                  program={program} 
                  onUpdate={onUpdateProgram}
                  onDelete={onDeleteProgram}
                  onView={onViewProgram}
                  onEdit={onEditProgram}
                  onViewStudents={(program) => {
                    alert(`Viewing students for ${program.name}`);
                  }}
                />
              ))}
              {filteredPrograms.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                    <BookOpen className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                    <p className="text-lg font-medium">No programs found</p>
                    <p className="text-sm">Create your first program to get started!</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Add Student Modal Component (from original)
const AddStudentModal = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    programInterest: '',
    leadSource: '',
    notes: ''
  });

  const handleSubmit = () => {
    if (!formData.firstName || !formData.lastName || !formData.email) {
      alert('Please fill in required fields');
      return;
    }
    
    const studentData = {
      name: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      phone: formData.phone,
      program: formData.programInterest,
      source: formData.leadSource,
      notes: formData.notes,
      status: 'new',
      score: Math.floor(Math.random() * 100)
    };
    
    onAdd(studentData);
    onClose();
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      programInterest: '',
      leadSource: '',
      notes: ''
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Add New Student - Database Connected</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Program Interest</label>
              <select
                value={formData.programInterest}
                onChange={(e) => setFormData(prev => ({ ...prev, programInterest: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select Program</option>
                <option value="Web Development">Web Development</option>
                <option value="Data Science">Data Science</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Digital Marketing">Digital Marketing</option>
                <option value="Medical Assistant">Medical Assistant</option>
                <option value="HVAC Technician">HVAC Technician</option>
                <option value="Culinary Arts">Culinary Arts</option>
                <option value="Automotive Technology">Automotive Technology</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Lead Source</label>
              <select
                value={formData.leadSource}
                onChange={(e) => setFormData(prev => ({ ...prev, leadSource: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select Source</option>
                <option value="Website">Website</option>
                <option value="Social Media">Social Media</option>
                <option value="Referral">Referral</option>
                <option value="Job Fair">Job Fair</option>
                <option value="Google Ads">Google Ads</option>
                <option value="Facebook Ad">Facebook Ad</option>
                <option value="Career Fair">Career Fair</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
            <textarea
              rows={3}
              placeholder="Additional information about this student..."
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end space-x-4 pt-6">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200"
            >
              Add Student to Database
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Add Program Modal Component (from original)
const AddProgramModal = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: '',
    cost: '',
    category: '',
    capacity: '',
    instructor: '',
    startDate: '',
    status: 'Draft',
    certificationOffered: true
  });

  const handleSubmit = () => {
    if (!formData.name || !formData.duration || !formData.cost || !formData.category) {
      alert('Please fill in required fields');
      return;
    }
    
    const programData = {
      id: Date.now(),
      ...formData,
      cost: formData.cost.startsWith('$') ? formData.cost : `$${formData.cost}`,
      capacity: parseInt(formData.capacity) || 20,
      enrolled: 0,
      createdAt: new Date().toISOString()
    };
    
    onAdd(programData);
    onClose();
    setFormData({
      name: '',
      description: '',
      duration: '',
      cost: '',
      category: '',
      capacity: '',
      instructor: '',
      startDate: '',
      status: 'Draft',
      certificationOffered: true
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Add New Program</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Program Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Web Development Bootcamp"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select Category</option>
                <option value="Technology">Technology</option>
                <option value="Business">Business</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Trade">Trade</option>
                <option value="Arts">Arts & Design</option>
                <option value="Education">Education</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of what students will learn..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Duration *</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                placeholder="e.g., 12 weeks"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cost *</label>
              <input
                type="text"
                value={formData.cost}
                onChange={(e) => setFormData(prev => ({ ...prev, cost: e.target.value }))}
                placeholder="e.g., $8,500"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Capacity</label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData(prev => ({ ...prev, capacity: e.target.value }))}
                placeholder="e.g., 25"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Instructor</label>
              <input
                type="text"
                value={formData.instructor}
                onChange={(e) => setFormData(prev => ({ ...prev, instructor: e.target.value }))}
                placeholder="e.g., Dr. Sarah Johnson"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
            <div className="flex items-center pt-8">
              <input
                type="checkbox"
                id="certification"
                checked={formData.certificationOffered}
                onChange={(e) => setFormData(prev => ({ ...prev, certificationOffered: e.target.checked }))}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="certification" className="ml-2 text-sm text-gray-700">
                Certification offered upon completion
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200"
            >
              Add Program
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Utility Components (from original)
const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-lg">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
      <div className={`${color} p-3 rounded-full`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

const QuickActionButton = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
  >
    <Icon className="w-8 h-8 mx-auto mb-3" />
    <span className="block font-medium">{label}</span>
  </button>
);

const NotificationContainer = ({ notifications }) => (
  <div className="fixed top-4 right-4 z-50 space-y-2">
    {notifications.map((notification) => (
      <div
        key={notification.id}
        className={`px-6 py-4 rounded-lg shadow-lg text-white font-medium transform transition-all duration-300 ${
          notification.type === 'success' ? 'bg-green-500' :
          notification.type === 'error' ? 'bg-red-500' :
          notification.type === 'warning' ? 'bg-yellow-500' :
          'bg-blue-500'
        }`}
      >
        <div className="flex items-center space-x-2">
          {notification.type === 'success' && <CheckCircle className="w-5 h-5" />}
          {notification.type === 'error' && <X className="w-5 h-5" />}
          {notification.type === 'warning' && <AlertCircle className="w-5 h-5" />}
          {notification.type === 'info' && <Bell className="w-5 h-5" />}
          <span>{notification.message}</span>
        </div>
      </div>
    ))}
  </div>
);

// Placeholder components (from original)
const CommunicationPage = () => (
  <div className="bg-white p-8 rounded-xl shadow-sm text-center">
    <MessageSquare className="w-16 h-16 mx-auto text-gray-400 mb-4" />
    <h3 className="text-xl font-semibold text-gray-600 mb-2">Communication Center</h3>
    <p className="text-gray-500">Manage email campaigns, SMS, and templates.</p>
  </div>
);

const CallScriptsPage = () => (
  <div className="bg-white p-8 rounded-xl shadow-sm text-center">
    <PhoneCall className="w-16 h-16 mx-auto text-gray-400 mb-4" />
    <h3 className="text-xl font-semibold text-gray-600 mb-2">Call Scripts</h3>
    <p className="text-gray-500">Professional scripts for student recruitment calls.</p>
  </div>
);

const CalendarPage = () => (
  <div className="bg-white p-8 rounded-xl shadow-sm text-center">
    <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
    <h3 className="text-xl font-semibold text-gray-600 mb-2">Calendar & Scheduling</h3>
    <p className="text-gray-500">Manage appointments and schedule follow-ups.</p>
  </div>
);

const FollowupsPage = ({ followUps, stats, filters, onFiltersChange }) => (
  <div className="bg-white p-8 rounded-xl shadow-sm text-center">
    <Clock className="w-16 h-16 mx-auto text-gray-400 mb-4" />
    <h3 className="text-xl font-semibold text-gray-600 mb-2">Follow-ups Management</h3>
    <p className="text-gray-500">Track and manage student follow-ups.</p>
    <p className="text-sm text-gray-400 mt-2">Follow-ups: {followUps.length}</p>
  </div>
);

const AnalyticsPage = ({ stats, students }) => (
  <div className="bg-white p-8 rounded-xl shadow-sm text-center">
    <BarChart3 className="w-16 h-16 mx-auto text-gray-400 mb-4" />
    <h3 className="text-xl font-semibold text-gray-600 mb-2">Analytics & Reports</h3>
    <p className="text-gray-500">Track performance and generate insights.</p>
    <p className="text-sm text-gray-400 mt-2">Total Students: {students.length}</p>
  </div>
);

const WorkflowsPage = () => (
  <div className="bg-white p-8 rounded-xl shadow-sm text-center">
    <Workflow className="w-16 h-16 mx-auto text-gray-400 mb-4" />
    <h3 className="text-xl font-semibold text-gray-600 mb-2">Workflow Automation</h3>
    <p className="text-gray-500">Create automated sequences for student engagement.</p>
  </div>
);

const DataManagementPage = () => (
  <div className="bg-white p-8 rounded-xl shadow-sm text-center">
    <Database className="w-16 h-16 mx-auto text-gray-400 mb-4" />
    <h3 className="text-xl font-semibold text-gray-600 mb-2">Data Management</h3>
    <p className="text-gray-500">Import, export, and manage your data.</p>
  </div>
);

export default ProRecruitCRM;