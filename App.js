import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Users, BookOpen, Mail, Phone, Clock, BarChart3, Settings, Database, Eye, Edit, Trash2, Plus, Download, Upload, Search, Filter, Send, Save, Check, X, GraduationCap, TrendingUp, AlertCircle, CheckCircle, User, LogOut, Home, MessageSquare, PhoneCall, CalendarDays, UserPlus, Target, Workflow, PieChart, FileText, Bell, Menu, Copy, Zap } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

// Utility Functions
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
    'Draft': 'bg-yellow-100 text-yellow-800',
    'sent': 'bg-green-100 text-green-800',
    'delivered': 'bg-blue-100 text-blue-800',
    'opened': 'bg-purple-100 text-purple-800',
    'clicked': 'bg-orange-100 text-orange-800',
    'failed': 'bg-red-100 text-red-800'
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

const ProRecruitCRM = () => {
  // State Management
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [students, setStudents] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [communicationHistory, setCommunicationHistory] = useState([]);
  const [callScripts, setCallScripts] = useState([]);
  const [stats, setStats] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [modals, setModals] = useState({});
  const [loading, setLoading] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editingProgram, setEditingProgram] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [viewingProgram, setViewingProgram] = useState(null);
  const [callingStudent, setCallingStudent] = useState(null);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [editingScript, setEditingScript] = useState(null);
  const [viewingScript, setViewingScript] = useState(null);
  const [filters, setFilters] = useState({
    studentSearch: '',
    statusFilter: '',
    programFilter: ''
  });

  // Sample Data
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
    }
  ];

  const sampleTemplates = [
    {
      id: 1,
      name: "Welcome Email",
      type: "email",
      subject: "Welcome to {program_name} - Next Steps",
      content: "Hi {student_name},\n\nThank you for your interest in our {program_name} program! We're excited to help you start your journey.\n\nNext steps:\n1. Complete your enrollment application\n2. Schedule a consultation call\n3. Review program materials\n\nBest regards,\n{sender_name}",
      category: "enrollment",
      lastUsed: "2024-08-20",
      timesUsed: 45
    },
    {
      id: 2,
      name: "Follow-up SMS",
      type: "sms",
      subject: "",
      content: "Hi {student_name}! This is {sender_name} from {school_name}. Just following up on your {program_name} inquiry. Are you available for a quick call today?",
      category: "follow-up",
      lastUsed: "2024-08-21",
      timesUsed: 23
    },
    {
      id: 3,
      name: "Program Information",
      type: "email",
      subject: "{program_name} - Complete Program Details",
      content: "Dear {student_name},\n\nAs requested, here are the complete details for our {program_name} program:\n\n• Duration: {program_duration}\n• Cost: {program_cost}\n• Start Date: {start_date}\n• Schedule: {schedule}\n\nWould you like to schedule a call to discuss this further?\n\nBest,\n{sender_name}",
      category: "information",
      lastUsed: "2024-08-19",
      timesUsed: 67
    }
  ];

  const sampleCommunicationHistory = [
    {
      id: 1,
      studentId: 1,
      studentName: "John Smith",
      type: "email",
      template: "Welcome Email",
      subject: "Welcome to Web Development - Next Steps",
      status: "opened",
      sentAt: "2024-08-20T10:30:00",
      openedAt: "2024-08-20T14:20:00",
      sentBy: "Demo User"
    },
    {
      id: 2,
      studentId: 2,
      studentName: "Sarah Johnson",
      type: "sms",
      template: "Follow-up SMS",
      subject: "",
      status: "delivered",
      sentAt: "2024-08-21T09:15:00",
      sentBy: "Demo User"
    },
    {
      id: 3,
      studentId: 1,
      studentName: "John Smith",
      type: "email",
      template: "Program Information",
      subject: "Web Development - Complete Program Details",
      status: "clicked",
      sentAt: "2024-08-19T16:45:00",
      openedAt: "2024-08-19T18:30:00",
      clickedAt: "2024-08-19T18:35:00",
      sentBy: "Demo User"
    }
  ];

  const sampleCallScripts = [
    {
      id: 1,
      name: "Cold Call - Initial Contact",
      category: "prospecting",
      type: "cold_call",
      difficulty: "beginner",
      duration: "3-5 minutes",
      objective: "Introduce our programs and schedule a consultation",
      script: `Hi {student_name}, this is {caller_name} from {school_name}. 

I hope I'm catching you at a good time. I'm calling because you recently showed interest in our {program_name} program through {lead_source}.

I wanted to personally reach out and see if you have a few minutes to discuss your career goals and how our program might help you achieve them.

[PAUSE FOR RESPONSE]

Great! I know your time is valuable, so let me ask - what specifically drew you to {program_name}? Are you looking to change careers, advance in your current field, or perhaps gain new skills?

[LISTEN TO RESPONSE]

That's fantastic. Based on what you've shared, I think our {program_name} program could be a perfect fit. We've had great success helping students like yourself {benefit_statement}.

I'd love to tell you more about the program structure, our job placement assistance, and financing options. Would you be available for a 15-minute call this week where I can provide more details and answer any questions you might have?

[SCHEDULE APPOINTMENT]

Perfect! I'll send you a calendar link and some program materials to review before our call. Is this the best number to reach you at?

Thank you for your time today, {student_name}. I'm looking forward to speaking with you on {appointment_date}!`,
      tips: [
        "Keep your tone friendly and conversational",
        "Listen more than you talk - ask open-ended questions",
        "Always confirm contact information",
        "Set clear expectations for the follow-up call"
      ],
      commonObjections: [
        {
          objection: "I'm not sure if I can afford it",
          response: "I completely understand budget is an important consideration. That's actually one of the things I'd love to discuss with you - we have several financing options and scholarship opportunities that many students find helpful. Can we schedule a brief call to go over the investment and payment plans?"
        },
        {
          objection: "I need to think about it",
          response: "Absolutely, this is a big decision and I want you to feel completely confident. What specific aspects would you like to think about? I'm happy to provide more information that might help with your decision."
        }
      ],
      lastUsed: "2024-08-21",
      timesUsed: 156,
      successRate: "73%"
    },
    {
      id: 2,
      name: "Follow-up Call - Interested Lead",
      category: "follow_up",
      type: "warm_call",
      difficulty: "beginner",
      duration: "5-10 minutes",
      objective: "Convert interested lead to enrollment consultation",
      script: `Hi {student_name}, this is {caller_name} from {school_name}. 

I spoke with you {days_since_contact} ago about our {program_name} program, and you mentioned you were interested in learning more.

I wanted to follow up and see if you've had a chance to review the materials I sent over, and if you have any questions I can answer for you.

[PAUSE FOR RESPONSE]

Great! I'm glad you found them helpful. Based on our previous conversation, you mentioned you were particularly interested in {specific_interest}. 

Our next cohort starts on {start_date}, and we're currently accepting applications. The great news is that we still have a few spots available, but they're filling up quickly.

I'd love to schedule you for a program consultation where we can:
- Do a deep dive into the curriculum 
- Discuss your career goals and how we'll help you achieve them
- Review financing options and payment plans
- Answer any questions you might have

This consultation usually takes about 30 minutes, and there's absolutely no obligation. Would you prefer a morning or afternoon time slot this week?

[SCHEDULE CONSULTATION]

Perfect! I'll send you a calendar invitation with all the details. In the meantime, is there anything specific you'd like me to prepare for our conversation?`,
      tips: [
        "Reference your previous conversation to build rapport",
        "Create urgency with enrollment deadlines",
        "Focus on benefits, not just features",
        "Always end with a clear next step"
      ],
      commonObjections: [
        {
          objection: "I'm still comparing programs",
          response: "That's smart - you want to make sure you choose the right program. What criteria are most important to you in making this decision? I'd be happy to show you how we compare and what makes our program unique."
        },
        {
          objection: "I'm not ready to start yet",
          response: "I understand timing is important. When would be the ideal time for you to start? We have multiple start dates throughout the year, so we can likely find something that works with your schedule."
        }
      ],
      lastUsed: "2024-08-20",
      timesUsed: 89,
      successRate: "68%"
    },
    {
      id: 3,
      name: "Enrollment Consultation Call",
      category: "enrollment",
      type: "consultation",
      difficulty: "intermediate",
      duration: "20-30 minutes",
      objective: "Complete enrollment application and secure deposit",
      script: `Hi {student_name}! Thank you so much for taking the time to speak with me today. I'm excited to learn more about your goals and show you exactly how our {program_name} program can help you achieve them.

Before we dive in, let me confirm - you're looking to {student_goal}, correct?

[CONFIRM GOALS]

Perfect. Let me start by giving you an overview of our program structure:

[PRESENT CURRICULUM - 5 minutes]
Our {program_name} program is {program_duration} long and covers:
- {key_skill_1} with hands-on projects
- {key_skill_2} using industry-standard tools
- {key_skill_3} with real-world applications
- Capstone project that goes in your portfolio

Now, let's talk about what happens after graduation:

[PRESENT OUTCOMES - 5 minutes]
- Job placement rate: {placement_rate}%
- Average salary increase: {salary_data}
- Career services support: Resume review, interview prep, job search assistance
- Alumni network: Over {alumni_count} graduates in the field

Let's discuss the investment:
- Total program cost: {program_cost}
- Payment plan options: Monthly installments available
- Scholarship opportunities: Merit-based and need-based available
- ISA option: Pay a percentage of salary after you're employed

Do you have any questions about the program structure, outcomes, or investment so far?

[ADDRESS QUESTIONS]

Based on everything we've discussed, and knowing your goals to {student_goal}, I believe this program would be an excellent fit for you.

Our next cohort starts {start_date}, and we have {spots_available} spots remaining. To secure your spot, we just need to complete the enrollment application and put down a small deposit of {deposit_amount}.

The application takes about 10 minutes, and I can walk you through it right now. Are you ready to get started?`,
      tips: [
        "Ask qualifying questions early to understand their motivation",
        "Present benefits in terms of their specific goals",
        "Handle objections immediately - don't let them fester",
        "Create urgency with limited spots/deadlines",
        "Always ask for the enrollment"
      ],
      commonObjections: [
        {
          objection: "I need to discuss this with my spouse/family",
          response: "I completely understand - this is a big decision that affects your whole family. What questions do you think they'll have? I can provide you with materials to help explain the program benefits and ROI so you can have an informed discussion together."
        },
        {
          objection: "The cost is higher than I expected",
          response: "I understand the investment is significant. Let's look at this differently - if the program helps you increase your salary by {salary_increase}, you'll recoup the investment in {payback_period}. Plus, we have financing options that can make the monthly payments very manageable."
        }
      ],
      lastUsed: "2024-08-19",
      timesUsed: 43,
      successRate: "89%"
    }
  ];

  // Initialize app
  useEffect(() => {
    // Load sample data
    setStudents(sampleStudents);
    setPrograms(samplePrograms);
    setTemplates(sampleTemplates);
    setCallScripts(sampleCallScripts);
    setCommunicationHistory(sampleCommunicationHistory);
    setStats({
      totalStudents: sampleStudents.length,
      newLeads: sampleStudents.filter(s => s.status === 'new').length,
      qualified: sampleStudents.filter(s => s.status === 'qualified').length,
      enrolled: sampleStudents.filter(s => s.status === 'enrolled').length
    });
    setAuthLoading(false);
    setIsAuthenticated(true);
    setCurrentUser({ name: 'Demo User', role: 'admin' });
    setCurrentRole('admin');
  }, []);

  // Utility Functions
  const showNotification = (message, type = 'info') => {
    const id = Date.now();
    const newNotification = { id, message, type };
    setNotifications(prev => [...prev, newNotification]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  const openModal = (modalName) => {
    setModals(prev => ({ ...prev, [modalName]: true }));
  };

  const closeModal = (modalName) => {
    setModals(prev => ({ ...prev, [modalName]: false }));
  };

  // Authentication
  const handleLogin = (email, password) => {
    setCurrentUser({ name: 'Demo User', email });
    setIsAuthenticated(true);
    showNotification('Login successful!', 'success');
    return true;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    showNotification('Logged out successfully', 'info');
  };

  // Data Management
  const addStudent = (studentData) => {
    const newStudent = {
      ...studentData,
      id: Date.now(),
      name: `${studentData.firstName} ${studentData.lastName}`,
      status: 'new',
      score: Math.floor(Math.random() * 100),
      lastContact: new Date().toISOString().split('T')[0]
    };
    setStudents(prev => [newStudent, ...prev]);
    showNotification('Student added successfully!', 'success');
  };

  const updateStudent = (id, updates) => {
    setStudents(prev => prev.map(student => 
      student.id === id ? { ...student, ...updates } : student
    ));
    showNotification('Student updated successfully!', 'success');
  };

  const deleteStudent = (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      setStudents(prev => prev.filter(student => student.id !== id));
      showNotification('Student deleted successfully!', 'success');
    }
  };

  const addProgram = (programData) => {
    const newProgram = {
      ...programData,
      id: Date.now(),
      enrolled: 0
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
    if (window.confirm('Are you sure you want to delete this program?')) {
      setPrograms(prev => prev.filter(program => program.id !== id));
      showNotification('Program deleted successfully!', 'success');
    }
  };

  // Communication Functions
  const addTemplate = (templateData) => {
    const newTemplate = {
      ...templateData,
      id: Date.now(),
      lastUsed: null,
      timesUsed: 0
    };
    setTemplates(prev => [newTemplate, ...prev]);
    showNotification('Template created successfully!', 'success');
  };

  const updateTemplate = (id, updates) => {
    setTemplates(prev => prev.map(template => 
      template.id === id ? { ...template, ...updates } : template
    ));
    showNotification('Template updated successfully!', 'success');
  };

  const deleteTemplate = (id) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      setTemplates(prev => prev.filter(template => template.id !== id));
      showNotification('Template deleted successfully!', 'success');
    }
  };

  const sendCommunication = (communicationData) => {
    const newCommunication = {
      id: Date.now(),
      ...communicationData,
      status: 'sent',
      sentAt: new Date().toISOString(),
      sentBy: currentUser.name
    };
    setCommunicationHistory(prev => [newCommunication, ...prev]);
    showNotification(`${communicationData.type} sent successfully!`, 'success');
  };

  // Call Scripts Functions
  const addCallScript = (scriptData) => {
    const newScript = {
      ...scriptData,
      id: Date.now(),
      lastUsed: null,
      timesUsed: 0,
      successRate: "0%"
    };
    setCallScripts(prev => [newScript, ...prev]);
    showNotification('Call script created successfully!', 'success');
  };

  const updateCallScript = (id, updates) => {
    setCallScripts(prev => prev.map(script => 
      script.id === id ? { ...script, ...updates } : script
    ));
    showNotification('Call script updated successfully!', 'success');
  };

  const deleteCallScript = (id) => {
    if (window.confirm('Are you sure you want to delete this call script?')) {
      setCallScripts(prev => prev.filter(script => script.id !== id));
      showNotification('Call script deleted successfully!', 'success');
    }
  };

  const markScriptAsUsed = (id) => {
    setCallScripts(prev => prev.map(script => 
      script.id === id ? { 
        ...script, 
        lastUsed: new Date().toISOString().split('T')[0],
        timesUsed: script.timesUsed + 1
      } : script
    ));
    showNotification('Script usage logged!', 'success');
  };

  // Filter Functions
  const getFilteredStudents = () => {
    return students.filter(student => {
      const matchesSearch = student.name.toLowerCase().includes(filters.studentSearch.toLowerCase());
      const matchesStatus = !filters.statusFilter || student.status === filters.statusFilter;
      const matchesProgram = !filters.programFilter || student.program === filters.programFilter;
      return matchesSearch && matchesStatus && matchesProgram;
    });
  };

  // Show loading screen
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center">
        <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-8 text-center">
          <GraduationCap className="w-16 h-16 mx-auto text-indigo-600 mb-4 animate-pulse" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">ProRecruit CRM</h1>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login screen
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
                <p className="text-sm opacity-90">Enterprise v12 - Enhanced Analytics ✅</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm">{currentUser?.name}</span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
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
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-y-auto">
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
              templates={templates}
              communicationHistory={communicationHistory}
              students={students}
              onOpenModal={openModal}
              onAddTemplate={addTemplate}
              onUpdateTemplate={updateTemplate}
              onDeleteTemplate={deleteTemplate}
              onEditTemplate={(template) => {
                setEditingTemplate(template);
                openModal('editTemplate');
              }}
              onSendCommunication={sendCommunication}
              selectedStudents={selectedStudents}
              onStudentSelectionChange={setSelectedStudents}
            />
          )}
          
          {activePage === 'callscripts' && (
            <CallScriptsPage 
              callScripts={callScripts}
              onOpenModal={openModal}
              onAddScript={addCallScript}
              onUpdateScript={updateCallScript}
              onDeleteScript={deleteCallScript}
              onViewScript={(script) => {
                setViewingScript(script);
                openModal('viewScript');
              }}
              onEditScript={(script) => {
                setEditingScript(script);
                openModal('editScript');
              }}
              onMarkAsUsed={markScriptAsUsed}
            />
          )}
          
          {activePage === 'analytics' && (
            <AnalyticsPage 
              students={students}
              programs={programs}
              communicationHistory={communicationHistory}
              callScripts={callScripts}
            />
          )}
          
          {activePage === 'calendar' && <PlaceholderPage title="Calendar & Scheduling" />}
          {activePage === 'followups' && <PlaceholderPage title="Follow-ups Management" />}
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

      {modals.addTemplate && (
        <AddTemplateModal
          onClose={() => closeModal('addTemplate')}
          onAdd={addTemplate}
        />
      )}

      {modals.editTemplate && editingTemplate && (
        <EditTemplateModal
          template={editingTemplate}
          onClose={() => {
            closeModal('editTemplate');
            setEditingTemplate(null);
          }}
          onSave={(updatedTemplate) => {
            updateTemplate(editingTemplate.id, updatedTemplate);
            closeModal('editTemplate');
            setEditingTemplate(null);
          }}
        />
      )}

      {modals.bulkCommunication && (
        <BulkCommunicationModal
          students={students}
          templates={templates}
          selectedStudents={selectedStudents}
          onClose={() => closeModal('bulkCommunication')}
          onSend={sendCommunication}
        />
      )}

      {modals.addScript && (
        <AddCallScriptModal
          onClose={() => closeModal('addScript')}
          onAdd={addCallScript}
        />
      )}

      {modals.editScript && editingScript && (
        <EditCallScriptModal
          script={editingScript}
          onClose={() => {
            closeModal('editScript');
            setEditingScript(null);
          }}
          onSave={(updatedScript) => {
            updateCallScript(editingScript.id, updatedScript);
            closeModal('editScript');
            setEditingScript(null);
          }}
        />
      )}

      {modals.viewScript && viewingScript && (
        <ViewCallScriptModal
          script={viewingScript}
          onClose={() => {
            closeModal('viewScript');
            setViewingScript(null);
          }}
          onEdit={(script) => {
            closeModal('viewScript');
            setEditingScript(script);
            openModal('editScript');
          }}
          onMarkAsUsed={() => {
            markScriptAsUsed(viewingScript.id);
            closeModal('viewScript');
            setViewingScript(null);
          }}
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
          showNotification={showNotification}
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
          showNotification={showNotification}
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

// Analytics Page Component
const AnalyticsPage = ({ students, programs, communicationHistory, callScripts }) => {
  const [timeRange, setTimeRange] = useState('30');
  const [activeTab, setActiveTab] = useState('overview');

  // Calculate analytics data
  const analytics = React.useMemo(() => {
    const statusDistribution = [
      { name: 'New', value: students.filter(s => s.status === 'new').length, color: '#3B82F6' },
      { name: 'Contacted', value: students.filter(s => s.status === 'contacted').length, color: '#EAB308' },
      { name: 'Qualified', value: students.filter(s => s.status === 'qualified').length, color: '#10B981' },
      { name: 'Applied', value: students.filter(s => s.status === 'applied').length, color: '#8B5CF6' },
      { name: 'Enrolled', value: students.filter(s => s.status === 'enrolled').length, color: '#059669' },
      { name: 'Rejected', value: students.filter(s => s.status === 'rejected').length, color: '#EF4444' }
    ];

    const conversionFunnel = [
      { stage: 'Leads', count: students.length, percentage: 100 },
      { stage: 'Contacted', count: students.filter(s => ['contacted', 'qualified', 'applied', 'enrolled'].includes(s.status)).length, percentage: 85 },
      { stage: 'Qualified', count: students.filter(s => ['qualified', 'applied', 'enrolled'].includes(s.status)).length, percentage: 65 },
      { stage: 'Applied', count: students.filter(s => ['applied', 'enrolled'].includes(s.status)).length, percentage: 45 },
      { stage: 'Enrolled', count: students.filter(s => s.status === 'enrolled').length, percentage: 25 }
    ];

    const programEnrollment = programs.map(program => ({
      name: program.name,
      enrolled: program.enrolled,
      capacity: program.capacity,
      revenue: parseInt(program.cost.replace(/[$,]/g, '')) * program.enrolled,
      fillRate: Math.round((program.enrolled / program.capacity) * 100)
    }));

    const monthlyTrends = [
      { month: 'Jan', leads: 45, enrolled: 12, revenue: 150000 },
      { month: 'Feb', leads: 52, enrolled: 15, revenue: 187500 },
      { month: 'Mar', leads: 38, enrolled: 8, revenue: 100000 },
      { month: 'Apr', leads: 65, enrolled: 18, revenue: 225000 },
      { month: 'May', leads: 58, enrolled: 16, revenue: 200000 },
      { month: 'Jun', leads: 71, enrolled: 22, revenue: 275000 },
      { month: 'Jul', leads: 49, enrolled: 14, revenue: 175000 },
      { month: 'Aug', leads: 67, enrolled: 19, revenue: 237500 }
    ];

    const communicationMetrics = {
      totalSent: communicationHistory.length,
      emailsSent: communicationHistory.filter(c => c.type === 'email').length,
      smsSent: communicationHistory.filter(c => c.type === 'sms').length,
      openRate: Math.round((communicationHistory.filter(c => c.openedAt).length / communicationHistory.filter(c => c.type === 'email').length) * 100) || 0,
      clickRate: Math.round((communicationHistory.filter(c => c.clickedAt).length / communicationHistory.filter(c => c.type === 'email').length) * 100) || 0
    };

    const leadSources = [
      { source: 'Website', count: Math.floor(students.length * 0.4), color: '#3B82F6' },
      { source: 'Social Media', count: Math.floor(students.length * 0.25), color: '#8B5CF6' },
      { source: 'Referral', count: Math.floor(students.length * 0.2), color: '#10B981' },
      { source: 'Google Ads', count: Math.floor(students.length * 0.1), color: '#F59E0B' },
      { source: 'Events', count: Math.floor(students.length * 0.05), color: '#EF4444' }
    ];

    const kpis = {
      totalRevenue: programEnrollment.reduce((sum, p) => sum + p.revenue, 0),
      avgDealSize: Math.round(programEnrollment.reduce((sum, p) => sum + p.revenue, 0) / programEnrollment.reduce((sum, p) => sum + p.enrolled, 0) || 0),
      conversionRate: Math.round((students.filter(s => s.status === 'enrolled').length / students.length) * 100),
      averageScore: Math.round(students.reduce((sum, s) => sum + s.score, 0) / students.length || 0)
    };

    return {
      statusDistribution,
      conversionFunnel,
      programEnrollment,
      monthlyTrends,
      communicationMetrics,
      leadSources,
      kpis
    };
  }, [students, programs, communicationHistory]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'programs', label: 'Programs', icon: BookOpen },
    { id: 'communication', label: 'Communication', icon: MessageSquare },
    { id: 'revenue', label: 'Revenue', icon: TrendingUp }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics & Reports</h1>
          <p className="text-gray-600 mt-2">Comprehensive insights into your recruitment performance</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
          <button className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Revenue" value={`$${analytics.kpis.totalRevenue.toLocaleString()}`} icon={TrendingUp} color="bg-green-500" />
        <StatCard title="Conversion Rate" value={`${analytics.kpis.conversionRate}%`} icon={Target} color="bg-blue-500" />
        <StatCard title="Avg Deal Size" value={`$${analytics.kpis.avgDealSize.toLocaleString()}`} icon={BarChart3} color="bg-purple-500" />
        <StatCard title="Avg Lead Score" value={analytics.kpis.averageScore} icon={CheckCircle} color="bg-orange-500" />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && <OverviewTab analytics={analytics} />}
          {activeTab === 'students' && <StudentsAnalyticsTab analytics={analytics} />}
          {activeTab === 'programs' && <ProgramsAnalyticsTab analytics={analytics} />}
          {activeTab === 'communication' && <CommunicationAnalyticsTab analytics={analytics} />}
          {activeTab === 'revenue' && <RevenueAnalyticsTab analytics={analytics} />}
        </div>
      </div>
    </div>
  );
};

// Analytics Tab Components
const OverviewTab = ({ analytics }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Student Status Distribution */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Student Status Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <RechartsPieChart>
            <Pie
              dataKey="value"
              data={analytics.statusDistribution}
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={({name, value}) => `${name}: ${value}`}
            >
              {analytics.statusDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </RechartsPieChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly Trends */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Monthly Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={analytics.monthlyTrends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="leads" stroke="#3B82F6" strokeWidth={2} />
            <Line type="monotone" dataKey="enrolled" stroke="#10B981" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* Conversion Funnel */}
    <div className="bg-gray-50 p-6 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Conversion Funnel</h3>
      <div className="space-y-4">
        {analytics.conversionFunnel.map((stage, index) => (
          <div key={stage.stage} className="flex items-center space-x-4">
            <div className="w-24 text-sm font-medium">{stage.stage}</div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-600">{stage.count} students</span>
                <span className="text-sm font-medium">{stage.percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${stage.percentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const StudentsAnalyticsTab = ({ analytics }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Lead Sources */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Lead Sources</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={analytics.leadSources}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="source" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Student Quality Metrics */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Student Quality Metrics</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 bg-white rounded-lg">
            <span className="font-medium">High Quality Leads (80+)</span>
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              {Math.round((analytics.statusDistribution.reduce((sum, status) => sum + status.value, 0) * 0.3))} students
            </span>
          </div>
          <div className="flex justify-between items-center p-4 bg-white rounded-lg">
            <span className="font-medium">Medium Quality Leads (60-79)</span>
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
              {Math.round((analytics.statusDistribution.reduce((sum, status) => sum + status.value, 0) * 0.5))} students
            </span>
          </div>
          <div className="flex justify-between items-center p-4 bg-white rounded-lg">
            <span className="font-medium">Low Quality Leads (<60)</span>
            <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
              {Math.round((analytics.statusDistribution.reduce((sum, status) => sum + status.value, 0) * 0.2))} students
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ProgramsAnalyticsTab = ({ analytics }) => {
  const [selectedProgram, setSelectedProgram] = useState('all');
  const [viewMode, setViewMode] = useState('overview');

  // Enhanced program analytics data
  const programAnalytics = React.useMemo(() => {
    const programTrends = [
      { month: 'Jan', webDev: 8, dataScience: 3, cybersecurity: 1 },
      { month: 'Feb', webDev: 12, dataScience: 2, cybersecurity: 1 },
      { month: 'Mar', webDev: 6, dataScience: 1, cybersecurity: 1 },
      { month: 'Apr', webDev: 15, dataScience: 2, cybersecurity: 1 },
      { month: 'May', webDev: 11, dataScience: 3, cybersecurity: 2 },
      { month: 'Jun', webDev: 18, dataScience: 3, cybersecurity: 1 },
      { month: 'Jul', webDev: 10, dataScience: 2, cybersecurity: 2 },
      { month: 'Aug', webDev: 14, dataScience: 3, cybersecurity: 2 }
    ];

    const programMetrics = analytics.programEnrollment.map(program => ({
      ...program,
      completionRate: Math.floor(Math.random() * 20) + 80, // 80-100%
      dropoutRate: Math.floor(Math.random() * 10) + 5, // 5-15%
      avgGrade: (Math.random() * 20 + 80).toFixed(1), // 80-100
      jobPlacementRate: Math.floor(Math.random() * 15) + 85, // 85-100%
      avgSalaryIncrease: Math.floor(Math.random() * 30000) + 25000, // $25k-55k
      studentSatisfaction: (Math.random() * 1 + 4).toFixed(1), // 4.0-5.0
      waitlistCount: Math.floor(Math.random() * 15) + 5,
      costPerAcquisition: Math.floor(Math.random() * 200) + 300, // $300-500
      timeToEnroll: Math.floor(Math.random() * 20) + 10, // 10-30 days
      instructorRating: (Math.random() * 0.5 + 4.5).toFixed(1) // 4.5-5.0
    }));

    const capacityUtilization = [
      { program: 'Web Dev', Jan: 85, Feb: 92, Mar: 78, Apr: 95, May: 88, Jun: 100, Jul: 82, Aug: 90 },
      { program: 'Data Science', Jan: 70, Feb: 75, Mar: 60, Apr: 85, May: 90, Jun: 95, Jul: 80, Aug: 88 },
      { program: 'Digital Marketing', Jan: 60, Feb: 65, Mar: 55, Apr: 70, May: 75, Jun: 80, Jul: 85, Aug: 90 }
    ];

    const performanceComparison = programMetrics.map(program => ({
      name: program.name.split(' ')[0], // Shortened names
      enrollment: program.enrolled,
      satisfaction: parseFloat(program.studentSatisfaction),
      completion: program.completionRate,
      placement: program.jobPlacementRate,
      revenue: program.revenue / 1000 // In thousands
    }));

    return {
      programTrends,
      programMetrics,
      capacityUtilization,
      performanceComparison
    };
  }, [analytics.programEnrollment]);

  const viewModes = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'performance', label: 'Performance', icon: TrendingUp },
    { id: 'financial', label: 'Financial', icon: PieChart },
    { id: 'students', label: 'Student Journey', icon: Users }
  ];

  return (
    <div className="space-y-6">
      {/* Enhanced Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {viewModes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setViewMode(mode.id)}
              className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                viewMode === mode.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <mode.icon className="w-4 h-4" />
              <span>{mode.label}</span>
            </button>
          ))}
        </div>
        <select
          value={selectedProgram}
          onChange={(e) => setSelectedProgram(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">All Programs</option>
          {analytics.programEnrollment.map((program, index) => (
            <option key={index} value={program.name}>{program.name}</option>
          ))}
        </select>
      </div>

      {/* Enhanced KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Programs</p>
              <p className="text-2xl font-bold">{analytics.programEnrollment.length}</p>
            </div>
            <BookOpen className="w-8 h-8 text-blue-200" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Avg Fill Rate</p>
              <p className="text-2xl font-bold">
                {Math.round(analytics.programEnrollment.reduce((sum, p) => sum + p.fillRate, 0) / analytics.programEnrollment.length)}%
              </p>
            </div>
            <Target className="w-8 h-8 text-green-200" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Avg Completion</p>
              <p className="text-2xl font-bold">
                {Math.round(programAnalytics.programMetrics.reduce((sum, p) => sum + p.completionRate, 0) / programAnalytics.programMetrics.length)}%
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-purple-200" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">Avg Satisfaction</p>
              <p className="text-2xl font-bold">
                {(programAnalytics.programMetrics.reduce((sum, p) => sum + parseFloat(p.studentSatisfaction), 0) / programAnalytics.programMetrics.length).toFixed(1)}
              </p>
            </div>
            <Users className="w-8 h-8 text-orange-200" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm">Total Waitlist</p>
              <p className="text-2xl font-bold">
                {programAnalytics.programMetrics.reduce((sum, p) => sum + p.waitlistCount, 0)}
              </p>
            </div>
            <Clock className="w-8 h-8 text-red-200" />
          </div>
        </div>
      </div>

      {/* Dynamic Content Based on View Mode */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Program Enrollment Trends */}
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="text-lg font-semibold mb-4">Monthly Enrollment Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={programAnalytics.programTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="webDev" stroke="#3B82F6" strokeWidth={2} name="Web Development" />
                <Line type="monotone" dataKey="dataScience" stroke="#10B981" strokeWidth={2} name="Data Science" />
                <Line type="monotone" dataKey="cybersecurity" stroke="#8B5CF6" strokeWidth={2} name="Digital Marketing" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Capacity Utilization Heatmap */}
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="text-lg font-semibold mb-4">Capacity Utilization (%)</h3>
            <div className="space-y-3">
              {programAnalytics.capacityUtilization.map((program, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium text-sm">{program.program}</span>
                    <span className="text-xs text-gray-500">Monthly Avg: {Math.round((program.Jan + program.Feb + program.Mar + program.Apr + program.May + program.Jun + program.Jul + program.Aug) / 8)}%</span>
                  </div>
                  <div className="grid grid-cols-8 gap-1">
                    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'].map((month) => (
                      <div key={month} className="text-center">
                        <div className="text-xs text-gray-500 mb-1">{month}</div>
                        <div 
                          className={`h-8 rounded flex items-center justify-center text-xs font-medium text-white ${
                            program[month] >= 90 ? 'bg-green-500' :
                            program[month] >= 70 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                        >
                          {program[month]}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {viewMode === 'performance' && (
        <div className="space-y-6">
          {/* Multi-Metric Performance Chart */}
          <div className="bg-white p-6 rounded-lg border">
            <h3 className="text-lg font-semibold mb-4">Program Performance Comparison</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={programAnalytics.performanceComparison}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="enrollment" fill="#3B82F6" name="Enrollment" />
                <Bar yAxisId="right" dataKey="satisfaction" fill="#10B981" name="Satisfaction (1-5)" />
                <Bar yAxisId="right" dataKey="completion" fill="#8B5CF6" name="Completion %" />
                <Bar yAxisId="right" dataKey="placement" fill="#F59E0B" name="Job Placement %" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Detailed Performance Metrics */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Detailed Performance Metrics</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Program</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Completion Rate</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Dropout Rate</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Avg Grade</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Job Placement</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Satisfaction</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Instructor Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {programAnalytics.programMetrics.map((program, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
      {new Date(communication.sentAt).toLocaleString()}
    </td>
    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
      {communication.sentBy}
    </td>
  </tr>
);

// Add Template Modal
const AddTemplateModal = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'email',
    category: 'enrollment',
    subject: '',
    content: ''
  });

  const handleSubmit = () => {
    if (formData.name && formData.content) {
      onAdd(formData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Create New Template</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Template Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., Welcome Email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="email">Email</option>
                <option value="sms">SMS</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="enrollment">Enrollment</option>
              <option value="follow-up">Follow-up</option>
              <option value="information">Information</option>
              <option value="reminder">Reminder</option>
              <option value="welcome">Welcome</option>
            </select>
          </div>
          
          {formData.type === 'email' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject Line</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., Welcome to {program_name}"
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows={8}
              placeholder="Use variables like {student_name}, {program_name}, {sender_name}, etc."
            />
          </div>
          
          <div className="flex justify-end space-x-4 pt-6">
            <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={handleSubmit} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Create Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Edit Template Modal
const EditTemplateModal = ({ template, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: template.name,
    type: template.type,
    category: template.category,
    subject: template.subject || '',
    content: template.content
  });

  const handleSubmit = () => {
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Edit Template</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Template Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows={8}
            />
          </div>
          
          <div className="flex justify-end space-x-4 pt-6">
            <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={handleSubmit} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Bulk Communication Modal
const BulkCommunicationModal = ({ students, templates, selectedStudents, onClose, onSend }) => {
  const [formData, setFormData] = useState({
    templateId: '',
    recipientType: 'selected',
    filterStatus: '',
    filterProgram: ''
  });

  const getRecipients = () => {
    if (formData.recipientType === 'selected') {
      return students.filter(s => selectedStudents.includes(s.id));
    }
    
    return students.filter(student => {
      const matchesStatus = !formData.filterStatus || student.status === formData.filterStatus;
      const matchesProgram = !formData.filterProgram || student.program === formData.filterProgram;
      return matchesStatus && matchesProgram;
    });
  };

  const selectedTemplate = templates.find(t => t.id === parseInt(formData.templateId));
  const recipients = getRecipients();

  const handleSend = () => {
    if (!selectedTemplate || recipients.length === 0) return;
    
    recipients.forEach(student => {
      onSend({
        studentId: student.id,
        studentName: student.name,
        type: selectedTemplate.type,
        template: selectedTemplate.name,
        subject: selectedTemplate.subject || ''
      });
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Bulk Communication</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Template</label>
            <select
              value={formData.templateId}
              onChange={(e) => setFormData(prev => ({ ...prev, templateId: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Choose a template...</option>
              {templates.map(template => (
                <option key={template.id} value={template.id}>
                  {template.name} ({template.type})
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex justify-end space-x-4 pt-6">
            <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button 
              onClick={handleSend}
              disabled={!selectedTemplate || recipients.length === 0}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Send to {recipients.length} Students
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Components (keeping existing components)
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
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleSubmit = () => {
    if (formData.email && formData.password) {
      onLogin(formData.email, formData.password);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <GraduationCap className="w-16 h-16 mx-auto text-indigo-600 mb-4" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            ProRecruit CRM
          </h1>
          <p className="text-gray-600 mt-2">Enterprise Version 12</p>
        </div>

        <div className="space-y-6">
          <div>
            <input
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200"
          >
            Sign In
          </button>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm font-medium text-gray-700 mb-2">Demo Access:</p>
          <p className="text-xs text-gray-600">Use any email and password to login</p>
        </div>
      </div>
    </div>
  );
};

const DashboardPage = ({ stats, students, onNavigate, onOpenModal }) => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
      <p className="text-gray-600 mt-2">Welcome to ProRecruit CRM Enterprise!</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard title="Total Students" value={stats.totalStudents || 0} icon={Users} color="bg-blue-500" />
      <StatCard title="New Leads" value={stats.newLeads || 0} icon={UserPlus} color="bg-green-500" />
      <StatCard title="Qualified" value={stats.qualified || 0} icon={CheckCircle} color="bg-purple-500" />
      <StatCard title="Enrolled" value={stats.enrolled || 0} icon={GraduationCap} color="bg-orange-500" />
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <QuickActionButton icon={UserPlus} label="Add Student" onClick={() => onOpenModal('addStudent')} />
      <QuickActionButton icon={BookOpen} label="Add Program" onClick={() => onOpenModal('addProgram')} />
      <QuickActionButton icon={Users} label="View Students" onClick={() => onNavigate('students')} />
      <QuickActionButton icon={BarChart3} label="Analytics" onClick={() => onNavigate('analytics')} />
    </div>
  </div>
);

const StudentsPage = ({ students, filters, onFiltersChange, onAddStudent, onUpdateStudent, onDeleteStudent, onOpenModal, onViewStudent, onEditStudent, onCallStudent }) => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Student Management</h1>
        <p className="text-gray-600 mt-2">Manage your student database and leads</p>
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Search Students</label>
          <input
            type="text"
            placeholder="Search by name..."
            value={filters.studentSearch}
            onChange={(e) => onFiltersChange(prev => ({ ...prev, studentSearch: e.target.value }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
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
            <option value="qualified">Qualified</option>
            <option value="enrolled">Enrolled</option>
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
          </select>
        </div>
      </div>
    </div>

    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Student</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Contact</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Program</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Score</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {students.map((student) => (
              <StudentRow 
                key={student.id} 
                student={student} 
                onView={onViewStudent}
                onCall={onCallStudent}
                onEdit={onEditStudent}
                onDelete={onDeleteStudent}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const StudentRow = ({ student, onView, onCall, onEdit, onDelete }) => (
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
      <div className={`w-8 h-8 rounded-full ${getScoreClass(student.score)} flex items-center justify-center text-white text-xs font-bold`}>
        {student.score}
      </div>
    </td>
    <td className="px-6 py-4">
      <div className="flex items-center space-x-2">
        <button onClick={() => onView(student)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg" title="View Details">
          <Eye className="w-4 h-4" />
        </button>
        <button onClick={() => onCall(student)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Call Student">
          <Phone className="w-4 h-4" />
        </button>
        <button onClick={() => onEdit(student)} className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg" title="Edit Student">
          <Edit className="w-4 h-4" />
        </button>
        <button onClick={() => onDelete(student.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Delete Student">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </td>
  </tr>
);

const ProgramsPage = ({ programs, onOpenModal, onAddProgram, onUpdateProgram, onDeleteProgram, onViewProgram, onEditProgram }) => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Programs Management</h1>
        <p className="text-gray-600 mt-2">Manage your educational programs</p>
      </div>
      <button
        onClick={() => onOpenModal('addProgram')}
        className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2"
      >
        <Plus className="w-5 h-5" />
        <span>Add Program</span>
      </button>
    </div>

    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Program</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Duration</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Cost</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Enrollment</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {programs.map((program) => (
              <ProgramRow 
                key={program.id} 
                program={program} 
                onView={onViewProgram}
                onEdit={onEditProgram}
                onDelete={onDeleteProgram}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const ProgramRow = ({ program, onView, onEdit, onDelete }) => {
  const enrollmentPercentage = Math.round((program.enrolled / program.capacity) * 100);
  
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4">
        <div>
          <div className="text-sm font-medium text-gray-900">{program.name}</div>
          <div className="text-sm text-gray-500">{program.description}</div>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(program.category)}`}>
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
              <div className="h-2 bg-green-500 rounded-full" style={{ width: `${enrollmentPercentage}%` }}></div>
            </div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-2">
          <button onClick={() => onView(program)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg" title="View Details">
            <Eye className="w-4 h-4" />
          </button>
          <button onClick={() => onEdit(program)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Edit Program">
            <Edit className="w-4 h-4" />
          </button>
          <button onClick={() => onDelete(program.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Delete Program">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

// Modals
const ViewStudentModal = ({ student, onClose, onEdit, showNotification }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">Student Details</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {student.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{student.name}</h2>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusClass(student.status)}`}>
                {student.status}
              </span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="text-gray-900">{student.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Phone</p>
              <p className="text-gray-900">{student.phone}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Program</p>
              <p className="text-gray-900">{student.program}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Lead Score</p>
              <div className={`w-10 h-10 rounded-full ${getScoreClass(student.score)} flex items-center justify-center text-white font-bold`}>
                {student.score}
              </div>
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button 
              onClick={() => {
                const mailtoLink = `mailto:${student.email}?subject=Follow up - ${student.program} Program`;
                window.open(mailtoLink, '_blank');
                showNotification(`Email client opened for ${student.name}`, 'success');
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Mail className="w-4 h-4" />
              <span>Send Email</span>
            </button>
            <button 
              onClick={() => {
                const smsLink = `sms:${student.phone}?body=Hi ${student.name}, this is regarding your ${student.program} program inquiry.`;
                window.open(smsLink, '_blank');
                showNotification(`SMS template opened for ${student.name}`, 'info');
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Send SMS</span>
            </button>
            <button onClick={() => onEdit(student)} className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              <Edit className="w-4 h-4" />
              <span>Edit Student</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ViewProgramModal = ({ program, onClose, onEdit, showNotification }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">Program Details</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{program.name}</h2>
            <p className="text-gray-600 mt-2">{program.description}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-500">Category</p>
              <p className="text-gray-900">{program.category}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Duration</p>
              <p className="text-gray-900">{program.duration}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Cost</p>
              <p className="text-gray-900 font-semibold">{program.cost}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Instructor</p>
              <p className="text-gray-900">{program.instructor}</p>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Enrollment</h4>
            <div className="flex justify-between text-sm mb-2">
              <span>{program.enrolled} enrolled</span>
              <span>{program.capacity} capacity</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="h-2 bg-green-500 rounded-full" style={{ width: `${(program.enrolled / program.capacity) * 100}%` }}></div>
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button 
              onClick={() => {
                const studentsInfo = `Students in ${program.name}:\n• John Smith\n• Sarah Johnson\n• Mike Davis\n\nTotal: ${program.enrolled} students`;
                alert(studentsInfo);
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Users className="w-4 h-4" />
              <span>View Students</span>
            </button>
            <button 
              onClick={() => {
                const scheduleInfo = `${program.name} Schedule:\n• Start Date: ${new Date(program.startDate).toLocaleDateString()}\n• Duration: ${program.duration}\n• Instructor: ${program.instructor}\n• Class Days: Mon, Wed, Fri`;
                alert(scheduleInfo);
                showNotification('Calendar integration coming soon!', 'info');
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Calendar className="w-4 h-4" />
              <span>Schedule</span>
            </button>
            <button 
              onClick={() => {
                const analytics = `${program.name} Analytics:\n• Enrollment: ${Math.round((program.enrolled/program.capacity)*100)}%\n• Revenue: ${(parseInt(program.cost.replace(/[$,]/g, '')) * program.enrolled).toLocaleString()}\n• Completion Rate: 94%`;
                alert(analytics);
                showNotification('Advanced analytics coming soon!', 'success');
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Analytics</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const EditStudentModal = ({ student, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: student.name,
    email: student.email,
    phone: student.phone,
    program: student.program,
    status: student.status,
    notes: student.notes || ''
  });

  const handleSubmit = () => {
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Edit Student</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex justify-end space-x-4 pt-6">
            <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={handleSubmit} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EditProgramModal = ({ program, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: program.name,
    description: program.description,
    duration: program.duration,
    cost: program.cost,
    category: program.category,
    capacity: program.capacity,
    instructor: program.instructor
  });

  const handleSubmit = () => {
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Edit Program</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Program Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cost</label>
              <input
                type="text"
                value={formData.cost}
                onChange={(e) => setFormData(prev => ({ ...prev, cost: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-4 pt-6">
            <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={handleSubmit} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CallStudentModal = ({ student, onClose, onComplete }) => {
  const [callData, setCallData] = useState({
    outcome: '',
    duration: '',
    notes: ''
  });

  const handleSubmit = () => {
    onComplete(callData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Call Log - {student.name}</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-indigo-50 p-4 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                {student.name.charAt(0)}
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">{student.name}</h4>
                <p className="text-sm text-gray-600">{student.phone} | {student.email}</p>
              </div>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Call Outcome</label>
            <select
              value={callData.outcome}
              onChange={(e) => setCallData(prev => ({ ...prev, outcome: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select outcome...</option>
              <option value="answered-interested">Answered - Interested</option>
              <option value="answered-not-interested">Answered - Not Interested</option>
              <option value="voicemail">Left Voicemail</option>
              <option value="no-answer">No Answer</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Call Duration (minutes)</label>
            <input
              type="number"
              value={callData.duration}
              onChange={(e) => setCallData(prev => ({ ...prev, duration: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
            <textarea
              value={callData.notes}
              onChange={(e) => setCallData(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows={4}
              placeholder="What was discussed? Student's concerns, interests, questions..."
            />
          </div>
          
          <div className="flex justify-end space-x-4 pt-6">
            <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={handleSubmit} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              Save Call Log
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AddStudentModal = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    programInterest: '',
    leadSource: ''
  });

  const handleSubmit = () => {
    if (formData.firstName && formData.lastName && formData.email) {
      onAdd(formData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Add New Student</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Program Interest</label>
            <select
              value={formData.programInterest}
              onChange={(e) => setFormData(prev => ({ ...prev, programInterest: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Program</option>
              <option value="Web Development">Web Development</option>
              <option value="Data Science">Data Science</option>
              <option value="Cybersecurity">Cybersecurity</option>
            </select>
          </div>
          <div className="flex justify-end space-x-4 pt-6">
            <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={handleSubmit} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Add Student
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AddProgramModal = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: '',
    cost: '',
    category: '',
    capacity: '',
    instructor: ''
  });

  const handleSubmit = () => {
    if (formData.name && formData.duration && formData.cost) {
      onAdd(formData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Add New Program</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Program Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cost</label>
              <input
                type="text"
                value={formData.cost}
                onChange={(e) => setFormData(prev => ({ ...prev, cost: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-4 pt-6">
            <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={handleSubmit} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Add Program
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Utility Components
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
        {notification.message}
      </div>
    ))}
  </div>
);

const PlaceholderPage = ({ title }) => (
  <div className="bg-white p-8 rounded-xl shadow-sm text-center">
    <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-4">
      <Settings className="w-8 h-8 text-gray-400" />
    </div>
    <h3 className="text-xl font-semibold text-gray-600 mb-2">{title}</h3>
    <p className="text-gray-500">This feature is coming soon!</p>
  </div>
);

export default ProRecruitCRM;4 py-4 text-sm font-medium text-gray-900">{program.name}</td>
                        <td className="px-4 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            program.completionRate >= 90 ? 'bg-green-100 text-green-800' :
                            program.completionRate >= 80 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {program.completionRate}%
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            program.dropoutRate <= 5 ? 'bg-green-100 text-green-800' :
                            program.dropoutRate <= 10 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {program.dropoutRate}%
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm font-medium">{program.avgGrade}</td>
                        <td className="px-4 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            program.jobPlacementRate >= 95 ? 'bg-green-100 text-green-800' :
                            program.jobPlacementRate >= 90 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {program.jobPlacementRate}%
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <div className="flex items-center">
                            <span className="mr-2">{program.studentSatisfaction}</span>
                            <div className="flex">
                              {[1,2,3,4,5].map((star) => (
                                <span key={star} className={`text-sm ${star <= Math.round(program.studentSatisfaction) ? 'text-yellow-400' : 'text-gray-300'}`}>
                                  ★
                                </span>
                              ))}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <div className="flex items-center">
                            <span className="mr-2">{program.instructorRating}</span>
                            <div className="flex">
                              {[1,2,3,4,5].map((star) => (
                                <span key={star} className={`text-sm ${star <= Math.round(program.instructorRating) ? 'text-yellow-400' : 'text-gray-300'}`}>
                                  ★
                                </span>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'financial' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue by Program */}
            <div className="bg-white p-6 rounded-lg border">
              <h3 className="text-lg font-semibold mb-4">Revenue Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <Pie
                    dataKey="revenue"
                    data={analytics.programEnrollment}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({name, revenue}) => `${name.split(' ')[0]}: $${(revenue/1000).toFixed(0)}K`}
                  >
                    {analytics.programEnrollment.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444'][index % 5]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>

            {/* Financial Metrics */}
            <div className="bg-white p-6 rounded-lg border">
              <h3 className="text-lg font-semibold mb-4">Financial Performance</h3>
              <div className="space-y-4">
                {programAnalytics.programMetrics.map((program, index) => (
                  <div key={index} className="border-l-4 border-indigo-500 pl-4">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium text-gray-900">{program.name}</h4>
                      <span className="text-lg font-bold text-green-600">${program.revenue.toLocaleString()}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Cost per Acquisition:</span>
                        <span className="ml-2 font-medium">${program.costPerAcquisition}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">ROI:</span>
                        <span className="ml-2 font-medium text-green-600">
                          {Math.round(((program.revenue / program.enrolled) - program.costPerAcquisition) / program.costPerAcquisition * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Financial Summary Table */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Financial Summary</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Program</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Revenue</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Cost/Acquisition</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Avg Salary Increase</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">ROI</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Profit Margin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {programAnalytics.programMetrics.map((program, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-4 text-sm font-medium text-gray-900">{program.name}</td>
                        <td className="px-4 py-4 text-sm font-bold text-green-600">${program.revenue.toLocaleString()}</td>
                        <td className="px-4 py-4 text-sm">${program.costPerAcquisition}</td>
                        <td className="px-4 py-4 text-sm font-medium text-blue-600">${program.avgSalaryIncrease.toLocaleString()}</td>
                        <td className="px-4 py-4 text-sm">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            {Math.round(((program.revenue / program.enrolled) - program.costPerAcquisition) / program.costPerAcquisition * 100)}%
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {Math.round((program.revenue - (program.costPerAcquisition * program.enrolled)) / program.revenue * 100)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'students' && (
        <div className="space-y-6">
          {/* Student Journey Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg border">
              <h3 className="text-lg font-semibold mb-4">Time to Enrollment</h3>
              <div className="space-y-3">
                {programAnalytics.programMetrics.map((program, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{program.name.split(' ')[0]}</span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                      {program.timeToEnroll} days
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg border">
              <h3 className="text-lg font-semibold mb-4">Waitlist Status</h3>
              <div className="space-y-3">
                {programAnalytics.programMetrics.map((program, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{program.name.split(' ')[0]}</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      program.waitlistCount > 10 ? 'bg-red-100 text-red-800' :
                      program.waitlistCount > 5 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {program.waitlistCount} waiting
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg border">
              <h3 className="text-lg font-semibold mb-4">Student Progress</h3>
              <div className="space-y-3">
                {programAnalytics.programMetrics.map((program, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{program.name.split(' ')[0]}</span>
                      <span>{program.completionRate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full"
                        style={{ width: `${program.completionRate}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Student Success Metrics */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Student Success Outcomes</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={programAnalytics.programMetrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{fontSize: 12}} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="completionRate" fill="#10B981" name="Completion Rate %" />
                    <Bar dataKey="jobPlacementRate" fill="#3B82F6" name="Job Placement %" />
                  </BarChart>
                </ResponsiveContainer>
                
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Success Highlights</h4>
                  {programAnalytics.programMetrics.map((program, index) => (
                    <div key={index} className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <h5 className="font-medium">{program.name}</h5>
                        <span className="text-sm text-gray-500">Enrolled: {program.enrolled}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="text-green-600">
                          <span className="font-medium">{Math.round(program.enrolled * program.completionRate / 100)}</span> graduated
                        </div>
                        <div className="text-blue-600">
                          <span className="font-medium">{Math.round(program.enrolled * program.jobPlacementRate / 100)}</span> employed
                        </div>
                        <div className="text-purple-600">
                          <span className="font-medium">+${program.avgSalaryIncrease.toLocaleString()}</span> avg increase
                        </div>
                        <div className="text-orange-600">
                          <span className="font-medium">{program.studentSatisfaction}★</span> satisfaction
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CommunicationAnalyticsTab = ({ analytics }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <StatCard title="Total Sent" value={analytics.communicationMetrics.totalSent} icon={Send} color="bg-blue-500" />
      <StatCard title="Emails" value={analytics.communicationMetrics.emailsSent} icon={Mail} color="bg-green-500" />
      <StatCard title="SMS" value={analytics.communicationMetrics.smsSent} icon={MessageSquare} color="bg-purple-500" />
      <StatCard title="Open Rate" value={`${analytics.communicationMetrics.openRate}%`} icon={Eye} color="bg-orange-500" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Communication Types */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Communication Breakdown</h3>
        <ResponsiveContainer width="100%" height={300}>
          <RechartsPieChart>
            <Pie
              dataKey="value"
              data={[
                { name: 'Email', value: analytics.communicationMetrics.emailsSent, color: '#3B82F6' },
                { name: 'SMS', value: analytics.communicationMetrics.smsSent, color: '#8B5CF6' }
              ]}
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={({name, value}) => `${name}: ${value}`}
            >
              <Cell fill="#3B82F6" />
              <Cell fill="#8B5CF6" />
            </Pie>
            <Tooltip />
          </RechartsPieChart>
        </ResponsiveContainer>
      </div>

      {/* Engagement Metrics */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Engagement Metrics</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 bg-white rounded-lg">
            <span className="font-medium">Open Rate</span>
            <span className="text-2xl font-bold text-green-600">{analytics.communicationMetrics.openRate}%</span>
          </div>
          <div className="flex justify-between items-center p-4 bg-white rounded-lg">
            <span className="font-medium">Click Rate</span>
            <span className="text-2xl font-bold text-blue-600">{analytics.communicationMetrics.clickRate}%</span>
          </div>
          <div className="flex justify-between items-center p-4 bg-white rounded-lg">
            <span className="font-medium">Response Rate</span>
            <span className="text-2xl font-bold text-purple-600">12%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const RevenueAnalyticsTab = ({ analytics }) => (
  <div className="space-y-6">
    {/* Revenue Trends */}
    <div className="bg-gray-50 p-6 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Revenue Trends</h3>
      <ResponsiveContainer width="100%" height={350}>
        <AreaChart data={analytics.monthlyTrends}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']} />
          <Area type="monotone" dataKey="revenue" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
        </AreaChart>
      </ResponsiveContainer>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Revenue by Program */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Revenue by Program</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={analytics.programEnrollment}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
            <Bar dataKey="revenue" fill="#10B981" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Revenue Metrics */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Revenue Metrics</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 bg-white rounded-lg">
            <span className="font-medium">Total Revenue</span>
            <span className="text-2xl font-bold text-green-600">${analytics.kpis.totalRevenue.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center p-4 bg-white rounded-lg">
            <span className="font-medium">Avg Deal Size</span>
            <span className="text-2xl font-bold text-blue-600">${analytics.kpis.avgDealSize.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center p-4 bg-white rounded-lg">
            <span className="font-medium">Monthly Growth</span>
            <span className="text-2xl font-bold text-purple-600">+15%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Call Scripts Page Component
const CallScriptsPage = ({ 
  callScripts, 
  onOpenModal, 
  onAddScript, 
  onUpdateScript, 
  onDeleteScript, 
  onViewScript, 
  onEditScript,
  onMarkAsUsed 
}) => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = [
    { id: 'all', label: 'All Scripts', count: callScripts.length },
    { id: 'prospecting', label: 'Prospecting', count: callScripts.filter(s => s.category === 'prospecting').length },
    { id: 'follow_up', label: 'Follow-up', count: callScripts.filter(s => s.category === 'follow_up').length },
    { id: 'enrollment', label: 'Enrollment', count: callScripts.filter(s => s.category === 'enrollment').length },
    { id: 'objection_handling', label: 'Objection Handling', count: callScripts.filter(s => s.category === 'objection_handling').length },
    { id: 're_engagement', label: 'Re-engagement', count: callScripts.filter(s => s.category === 're_engagement').length }
  ];

  const filteredScripts = callScripts.filter(script => {
    const matchesCategory = activeCategory === 'all' || script.category === activeCategory;
    const matchesSearch = script.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         script.objective.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const scriptStats = {
    totalScripts: callScripts.length,
    avgSuccessRate: Math.round(callScripts.reduce((acc, script) => acc + parseInt(script.successRate), 0) / callScripts.length) || 0,
    mostUsed: callScripts.sort((a, b) => b.timesUsed - a.timesUsed)[0]?.name || 'N/A',
    recentlyUpdated: callScripts.filter(s => s.lastUsed && new Date(s.lastUsed) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Call Scripts</h1>
          <p className="text-gray-600 mt-2">Professional call scripts and objection handling guides</p>
        </div>
        <button
          onClick={() => onOpenModal('addScript')}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>New Script</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Scripts" value={scriptStats.totalScripts} icon={FileText} color="bg-blue-500" />
        <StatCard title="Avg Success Rate" value={`${scriptStats.avgSuccessRate}%`} icon={TrendingUp} color="bg-green-500" />
        <StatCard title="Most Used" value={scriptStats.mostUsed} icon={Target} color="bg-purple-500" />
        <StatCard title="Used This Week" value={scriptStats.recentlyUpdated} icon={Clock} color="bg-orange-500" />
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search scripts by name or objective..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex space-x-2 overflow-x-auto">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all duration-200 ${
                  activeCategory === category.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.label} ({category.count})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scripts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredScripts.map((script) => (
          <CallScriptCard
            key={script.id}
            script={script}
            onView={onViewScript}
            onEdit={onEditScript}
            onDelete={onDeleteScript}
            onMarkAsUsed={onMarkAsUsed}
          />
        ))}
      </div>

      {filteredScripts.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No scripts found</h3>
          <p className="text-gray-500">Try adjusting your search or create a new call script.</p>
        </div>
      )}
    </div>
  );
};

// Call Script Card Component
const CallScriptCard = ({ script, onView, onEdit, onDelete, onMarkAsUsed }) => {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'prospecting': 'bg-blue-100 text-blue-800',
      'follow_up': 'bg-green-100 text-green-800',
      'enrollment': 'bg-purple-100 text-purple-800',
      'objection_handling': 'bg-red-100 text-red-800',
      're_engagement': 'bg-orange-100 text-orange-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border hover:shadow-xl transition-all duration-200">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">{script.name}</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(script.category)}`}>
                {script.category.replace('_', ' ')}
              </span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(script.difficulty)}`}>
                {script.difficulty}
              </span>
            </div>
          </div>
          <div className="flex space-x-1">
            <button
              onClick={() => onView(script)}
              className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
              title="View Script"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => onEdit(script)}
              className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
              title="Edit Script"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(script.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
              title="Delete Script"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          <span className="font-medium">Objective:</span> {script.objective}
        </p>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Duration:</span>
            <span className="font-medium">{script.duration}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Success Rate:</span>
            <span className="font-medium text-green-600">{script.successRate}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Times Used:</span>
            <span className="font-medium">{script.timesUsed}</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <button
            onClick={() => onMarkAsUsed(script.id)}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white py-2 rounded-lg font-medium hover:from-green-700 hover:to-blue-700 transition-all duration-200"
          >
            Use This Script
          </button>
        </div>
      </div>
    </div>
  );
};

// Call Script Modals
const ViewCallScriptModal = ({ script, onClose, onEdit, onMarkAsUsed }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">{script.name}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="space-y-6">
          {/* Header Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Script Details</h4>
              <div className="space-y-2 text-sm">
                <div><span className="font-medium">Category:</span> {script.category.replace('_', ' ')}</div>
                <div><span className="font-medium">Difficulty:</span> {script.difficulty}</div>
                <div><span className="font-medium">Duration:</span> {script.duration}</div>
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Performance</h4>
              <div className="space-y-2 text-sm">
                <div><span className="font-medium">Success Rate:</span> <span className="text-green-600">{script.successRate}</span></div>
                <div><span className="font-medium">Times Used:</span> {script.timesUsed}</div>
                <div><span className="font-medium">Last Used:</span> {script.lastUsed ? new Date(script.lastUsed).toLocaleDateString() : 'Never'}</div>
              </div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-lg">
              <h4 className="font-semibold text-indigo-900 mb-2">Objective</h4>
              <p className="text-sm text-indigo-800">{script.objective}</p>
            </div>
          </div>

          {/* Script Content */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Call Script
            </h4>
            <div className="prose max-w-none">
              <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800 bg-white p-4 rounded border">
                {script.script}
              </pre>
            </div>
          </div>

          {/* Tips */}
          {script.tips && script.tips.length > 0 && (
            <div className="bg-green-50 p-6 rounded-lg">
              <h4 className="font-semibold text-green-900 mb-4 flex items-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                Call Tips
              </h4>
              <ul className="space-y-2">
                {script.tips.map((tip, index) => (
                  <li key={index} className="flex items-start">
                    <Check className="w-4 h-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-green-800">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Common Objections */}
          {script.commonObjections && script.commonObjections.length > 0 && (
            <div className="bg-yellow-50 p-6 rounded-lg">
              <h4 className="font-semibold text-yellow-900 mb-4 flex items-center">
                <AlertCircle className="w-5 h-5 mr-2" />
                Common Objections & Responses
              </h4>
              <div className="space-y-4">
                {script.commonObjections.map((objection, index) => (
                  <div key={index} className="bg-white p-4 rounded border">
                    <div className="mb-2">
                      <span className="font-semibold text-red-700">Objection:</span>
                      <p className="text-sm text-gray-700 mt-1">"{objection.objection}"</p>
                    </div>
                    <div>
                      <span className="font-semibold text-green-700">Response:</span>
                      <p className="text-sm text-gray-700 mt-1">{objection.response}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between pt-6 border-t border-gray-200">
            <button
              onClick={() => {
                navigator.clipboard.writeText(script.script);
                alert('Script copied to clipboard!');
              }}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Script</span>
            </button>
            <div className="flex space-x-3">
              <button
                onClick={() => onEdit(script)}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                <Edit className="w-4 h-4" />
                <span>Edit Script</span>
              </button>
              <button
                onClick={onMarkAsUsed}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Mark as Used</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const AddCallScriptModal = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'prospecting',
    difficulty: 'beginner',
    duration: '',
    objective: '',
    script: '',
    tips: [''],
    commonObjections: [{ objection: '', response: '' }]
  });

  const handleSubmit = () => {
    if (formData.name && formData.objective && formData.script) {
      const cleanedData = {
        ...formData,
        tips: formData.tips.filter(tip => tip.trim() !== ''),
        commonObjections: formData.commonObjections.filter(obj => obj.objection.trim() !== '' && obj.response.trim() !== '')
      };
      onAdd(cleanedData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Create New Call Script</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Script Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., Cold Call - Tech Bootcamp"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="prospecting">Prospecting</option>
                <option value="follow_up">Follow-up</option>
                <option value="enrollment">Enrollment</option>
                <option value="objection_handling">Objection Handling</option>
                <option value="re_engagement">Re-engagement</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Call Script</label>
            <textarea
              value={formData.script}
              onChange={(e) => setFormData(prev => ({ ...prev, script: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows={12}
              placeholder="Write your call script here. Use variables like {student_name}, {caller_name}, {school_name}, etc."
            />
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={handleSubmit} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Create Script
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EditCallScriptModal = ({ script, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: script.name,
    category: script.category,
    difficulty: script.difficulty,
    duration: script.duration,
    objective: script.objective,
    script: script.script
  });

  const handleSubmit = () => {
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Edit Call Script</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Script Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Call Script</label>
            <textarea
              value={formData.script}
              onChange={(e) => setFormData(prev => ({ ...prev, script: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows={12}
            />
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={handleSubmit} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Communication Page Component
const CommunicationPage = ({ 
  templates, 
  communicationHistory, 
  students, 
  onOpenModal, 
  onAddTemplate, 
  onUpdateTemplate, 
  onDeleteTemplate, 
  onEditTemplate, 
  onSendCommunication,
  selectedStudents,
  onStudentSelectionChange 
}) => {
  const [activeTab, setActiveTab] = useState('templates');

  const communicationStats = {
    totalSent: communicationHistory.length,
    emailsSent: communicationHistory.filter(c => c.type === 'email').length,
    smsSent: communicationHistory.filter(c => c.type === 'sms').length,
    openRate: Math.round((communicationHistory.filter(c => c.openedAt).length / communicationHistory.filter(c => c.type === 'email').length) * 100) || 0
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Communication Center</h1>
          <p className="text-gray-600 mt-2">Manage templates, send messages, and track communications</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => onOpenModal('addTemplate')}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>New Template</span>
          </button>
          <button
            onClick={() => onOpenModal('bulkCommunication')}
            className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:from-green-700 hover:to-blue-700 transition-all duration-200 flex items-center space-x-2"
          >
            <Zap className="w-5 h-5" />
            <span>Bulk Send</span>
          </button>
        </div>
      </div>

      {/* Communication Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Sent" value={communicationStats.totalSent} icon={Send} color="bg-blue-500" />
        <StatCard title="Emails Sent" value={communicationStats.emailsSent} icon={Mail} color="bg-green-500" />
        <StatCard title="SMS Sent" value={communicationStats.smsSent} icon={MessageSquare} color="bg-purple-500" />
        <StatCard title="Open Rate" value={`${communicationStats.openRate}%`} icon={Eye} color="bg-orange-500" />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('templates')}
              className={`py-4 border-b-2 font-medium text-sm ${
                activeTab === 'templates'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Templates ({templates.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 border-b-2 font-medium text-sm ${
                activeTab === 'history'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Communication History ({communicationHistory.length})
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'templates' && (
            <TemplatesTab
              templates={templates}
              onEdit={onEditTemplate}
              onDelete={onDeleteTemplate}
            />
          )}
          
          {activeTab === 'history' && (
            <CommunicationHistoryTab
              history={communicationHistory}
            />
          )}
        </div>
      </div>
    </div>
  );
};

// Templates Tab Component
const TemplatesTab = ({ templates, onEdit, onDelete }) => (
  <div className="space-y-4">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  </div>
);

// Template Card Component
const TemplateCard = ({ template, onEdit, onDelete }) => (
  <div className="bg-gray-50 rounded-lg p-4 border hover:shadow-md transition-all duration-200">
    <div className="flex justify-between items-start mb-3">
      <div>
        <h3 className="font-semibold text-gray-900">{template.name}</h3>
        <div className="flex items-center space-x-2 mt-1">
          <span className={`px-2 py-1 rounded text-xs font-medium ${
            template.type === 'email' 
              ? 'bg-blue-100 text-blue-800' 
              : 'bg-green-100 text-green-800'
          }`}>
            {template.type}
          </span>
          <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
            {template.category}
          </span>
        </div>
      </div>
      <div className="flex space-x-1">
        <button
          onClick={() => onEdit(template)}
          className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"
          title="Edit Template"
        >
          <Edit className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(template.id)}
          className="p-1 text-red-600 hover:bg-red-50 rounded"
          title="Delete Template"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
    
    {template.subject && (
      <p className="text-sm font-medium text-gray-700 mb-2">
        Subject: {template.subject}
      </p>
    )}
    
    <p className="text-sm text-gray-600 mb-3 line-clamp-3">
      {template.content}
    </p>
    
    <div className="flex justify-between text-xs text-gray-500">
      <span>Used {template.timesUsed} times</span>
      {template.lastUsed && (
        <span>Last: {new Date(template.lastUsed).toLocaleDateString()}</span>
      )}
    </div>
  </div>
);

// Communication History Tab Component
const CommunicationHistoryTab = ({ history }) => (
  <div className="space-y-4">
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Template</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent By</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {history.map((communication) => (
            <CommunicationHistoryRow
              key={communication.id}
              communication={communication}
            />
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

// Communication History Row Component
const CommunicationHistoryRow = ({ communication }) => (
  <tr className="hover:bg-gray-50">
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="text-sm font-medium text-gray-900">{communication.studentName}</div>
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        communication.type === 'email' 
          ? 'bg-blue-100 text-blue-800' 
          : 'bg-green-100 text-green-800'
      }`}>
        {communication.type === 'email' ? <Mail className="w-3 h-3 mr-1" /> : <MessageSquare className="w-3 h-3 mr-1" />}
        {communication.type}
      </span>
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="text-sm text-gray-900">{communication.template}</div>
      {communication.subject && (
        <div className="text-sm text-gray-500">{communication.subject}</div>
      )}
    </td>
    <td className="px-6 py-4 whitespace-nowrap">
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(communication.status)}`}>
        {communication.status}
      </span>
    </td>
    <td className="px-