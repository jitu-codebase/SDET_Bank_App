'use client';

import React, { useState, useEffect, useRef } from 'react';
import { AppProvider, useApp, apiCall, CustomerData, TransactionData } from '@/lib/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';
import {
  Building2, LogIn, UserPlus, ArrowRight, ArrowLeft, Home as HomeIcon, Wallet, ArrowDownCircle,
  ArrowUpCircle, Send, User, FileText, Loader2, AlertTriangle, CheckCircle2,
  XCircle, Eye, EyeOff, RefreshCw, Trash2, Edit, Save, IndianRupee,
  Shield, Phone, Mail, MapPin, CreditCard, Landmark, ChevronLeft, ChevronRight,
  Code2, Zap, Upload, Palette, Calendar, Clock, Search, Plus, Minus, Info,
  ExternalLink, Settings, Bell, Star, Heart, Bookmark, Share2, Download,
  Filter, SortAsc, Grid3X3, List, Menu, X, ChevronDown, ChevronUp,
  Play, Pause, SkipForward, SkipBack, Volume2, Sun, Moon, Copy, Check
} from 'lucide-react';

// ============================================================
// CONSTANTS
// ============================================================
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi'
];

const CITIES_BY_STATE: Record<string, string[]> = {
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Hubli', 'Mangaluru', 'Belagavi'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli'],
  'Delhi': ['New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Prayagraj'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam'],
  'Haryana': ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Karnal'],
  'Punjab': ['Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Tirupati'],
};

const INCOME_SOURCES = ['Salary', 'Business', 'Freelance', 'Agriculture', 'Investment', 'Rental Income', 'Pension', 'Other'];
const SALARY_RANGES = [
  'Below ₹2,50,000', '₹2,50,000 - ₹5,00,000', '₹5,00,000 - ₹7,50,000',
  '₹7,50,000 - ₹10,00,000', '₹10,00,000 - ₹15,00,000', '₹15,00,000 - ₹25,00,000', 'Above ₹25,00,000'
];
const INVESTMENT_INTERESTS = ['Fixed Deposits', 'Mutual Funds', 'Stocks', 'Bonds', 'Real Estate', 'Gold', 'PPF', 'NPS', 'Crypto', 'Insurance'];

const ONBOARDING_STEPS = [
  { num: 1, label: 'Personal Details' },
  { num: 2, label: 'Address' },
  { num: 3, label: 'Email' },
  { num: 4, label: 'Mobile + OTP' },
  { num: 5, label: 'Credentials' },
  { num: 6, label: 'KYC' },
  { num: 7, label: 'Financial' },
  { num: 8, label: 'Account Creation' },
];

// ============================================================
// LOADING SPINNER
// ============================================================
function LoadingSpinner({ text = 'Processing...' }: { text?: string }) {
  return (
    <div data-testid="loading-spinner" className="flex flex-col items-center justify-center gap-3 py-8">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

// ============================================================
// NAVBAR (Enhanced)
// ============================================================
function Navbar() {
  const { currentView, setView, customer, logout } = useApp();
  const isLoggedIn = ['dashboard', 'deposit', 'withdraw', 'transfer', 'profile', 'automation', 'api-docs', 'swagger'].includes(currentView);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header data-testid="navbar" className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-xl shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div data-testid="logo" className="flex items-center gap-2.5 cursor-pointer group" onClick={() => setView(isLoggedIn ? 'dashboard' : 'landing')}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md group-hover:shadow-lg transition-shadow">
            <Landmark className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight leading-none">SDET Bank</span>
            <span className="text-[10px] text-muted-foreground font-medium tracking-wider uppercase">Automation Ready</span>
          </div>
        </div>

        {isLoggedIn && customer ? (
          <nav data-testid="main-nav" className="hidden md:flex items-center gap-1">
            {[
              { view: 'dashboard' as const, icon: HomeIcon, label: 'Dashboard' },
              { view: 'deposit' as const, icon: ArrowDownCircle, label: 'Deposit' },
              { view: 'withdraw' as const, icon: ArrowUpCircle, label: 'Withdraw' },
              { view: 'transfer' as const, icon: Send, label: 'Transfer' },
              { view: 'automation' as const, icon: Code2, label: 'Automation' },
              { view: 'swagger' as const, icon: FileText, label: 'Swagger' },
              { view: 'profile' as const, icon: User, label: 'Profile' },
            ].map(item => (
              <Button key={item.view} data-testid={`nav-${item.view}`} variant={currentView === item.view ? 'default' : 'ghost'} size="sm" onClick={() => setView(item.view)} className={currentView === item.view ? 'bg-emerald-600 hover:bg-emerald-700' : ''}>
                <item.icon className="mr-1.5 h-4 w-4" /> {item.label}
              </Button>
            ))}
            <Separator orientation="vertical" className="mx-2 h-6" />
            <Button data-testid="nav-logout" variant="outline" size="sm" onClick={logout} className="text-red-600 hover:text-red-700 hover:bg-red-50">
              <LogIn className="mr-1.5 h-4 w-4" /> Logout
            </Button>
          </nav>
        ) : (
          <div className="flex items-center gap-2">
            <Button data-testid="nav-login-btn" variant="ghost" size="sm" onClick={() => setView('login')}>
              <LogIn className="mr-1.5 h-4 w-4" /> Login
            </Button>
            <Button data-testid="nav-register-btn" size="sm" onClick={() => setView('onboarding')} className="bg-emerald-600 hover:bg-emerald-700">
              <UserPlus className="mr-1.5 h-4 w-4" /> Register
            </Button>
          </div>
        )}

        {/* Mobile menu button */}
        {isLoggedIn && (
          <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <Menu className="h-5 w-5" />
          </Button>
        )}
      </div>
      {/* Mobile nav */}
      {isLoggedIn && mobileMenuOpen && (
        <div className="md:hidden border-t p-3 bg-white space-y-1">
          {[
            { view: 'dashboard' as const, icon: HomeIcon, label: 'Dashboard' },
            { view: 'deposit' as const, icon: ArrowDownCircle, label: 'Deposit' },
            { view: 'withdraw' as const, icon: ArrowUpCircle, label: 'Withdraw' },
            { view: 'transfer' as const, icon: Send, label: 'Transfer' },
            { view: 'automation' as const, icon: Code2, label: 'Automation' },
            { view: 'swagger' as const, icon: FileText, label: 'Swagger' },
            { view: 'profile' as const, icon: User, label: 'Profile' },
          ].map(item => (
            <Button key={item.view} variant={currentView === item.view ? 'default' : 'ghost'} size="sm" onClick={() => { setView(item.view); setMobileMenuOpen(false); }} className={`w-full justify-start ${currentView === item.view ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}>
              <item.icon className="mr-2 h-4 w-4" /> {item.label}
            </Button>
          ))}
          <Separator />
          <Button variant="ghost" size="sm" onClick={logout} className="w-full justify-start text-red-600">
            <LogIn className="mr-2 h-4 w-4" /> Logout
          </Button>
        </div>
      )}
    </header>
  );
}

// ============================================================
// FOOTER (Enhanced)
// ============================================================
function Footer() {
  return (
    <footer data-testid="footer" className="mt-auto border-t bg-gradient-to-r from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-emerald-600 text-white">
              <Landmark className="h-3 w-3" />
            </div>
            <span>© 2025 SDET Bank. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Shield className="h-3 w-3 text-emerald-600" /> RBI Regulated</span>
            <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-emerald-600" /> DICGC Insured</span>
            <span className="flex items-center gap-1"><Shield className="h-3 w-3 text-emerald-600" /> ISO 27001</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ============================================================
// LANDING PAGE (Enhanced)
// ============================================================
function LandingPage() {
  const { setView, setLoading } = useApp();
  const { toast } = useToast();

  const handleSeed = async () => {
    setLoading(true);
    try {
      const result = await apiCall('/seed', 'POST');
      toast({ title: '✅ Database Seeded!', description: `Test users: ${result.testUsers?.map((u: { username: string }) => u.username).join(', ')}`, duration: 8000 });
    } catch (err: unknown) {
      toast({ title: 'Seed Error', description: (err as Error).message || 'Failed to seed', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="landing-page" className="flex flex-col items-center gap-10 py-10">
      {/* Hero */}
      <div className="text-center space-y-5 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
          <Zap className="h-4 w-4" /> Built for SDET Automation Testing
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-700 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
          Welcome to SDET Bank
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          A comprehensive Indian banking application designed for <strong>advanced automation testing</strong>.
          Experience realistic banking operations with multi-step onboarding, transactions, self-service, and <strong>35+ UI elements</strong> for Playwright practice.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 max-w-5xl w-full">
        {[
          { icon: UserPlus, title: 'Open Account', desc: '8-step onboarding with dedupe, KYC, OTP', testId: 'feature-register', onClick: () => setView('onboarding') },
          { icon: LogIn, title: 'Login', desc: 'Secure auth with full banking dashboard', testId: 'feature-login', onClick: () => setView('login') },
          { icon: Code2, title: 'Automation Lab', desc: '35+ UI elements for Playwright practice', testId: 'feature-automation', onClick: () => setView('login') },
          { icon: FileText, title: 'API Docs', desc: 'Swagger API documentation for testing', testId: 'feature-api', onClick: () => setView('api-docs') },
        ].map(f => (
          <Card key={f.testId} data-testid={f.testId} className="cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group border-0 shadow-md" onClick={f.onClick}>
            <CardHeader className="text-center pb-2">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                <f.icon className="h-7 w-7" />
              </div>
              <CardTitle className="text-lg mt-3">{f.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-center text-sm text-muted-foreground pb-4">{f.desc}</CardContent>
          </Card>
        ))}
      </div>

      {/* Test Data */}
      <Alert data-testid="test-data-alert" className="max-w-5xl border-emerald-200 bg-emerald-50/50">
        <Shield className="h-4 w-4 text-emerald-600" />
        <AlertTitle className="text-emerald-800">Test Data Setup</AlertTitle>
        <AlertDescription className="flex items-center gap-3 text-emerald-700">
          Seed the database with test accounts for automation testing.
          <Button data-testid="seed-btn" variant="outline" size="sm" onClick={handleSeed} className="border-emerald-300 text-emerald-700 hover:bg-emerald-100">
            <RefreshCw className="mr-1 h-3 w-3" /> Seed Test Data
          </Button>
        </AlertDescription>
      </Alert>

      {/* Automation Highlights */}
      <div className="max-w-5xl w-full">
        <h2 className="text-2xl font-bold text-center mb-6">🧪 Automation Practice Elements</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {[
            { icon: Edit, label: 'Text Inputs' }, { icon: CreditCard, label: 'Dropdowns' },
            { icon: Calendar, label: 'Date Pickers' }, { icon: Shield, label: 'Modals' },
            { icon: Upload, label: 'File Upload' }, { icon: Palette, label: 'Color Pickers' },
            { icon: CheckCircle2, label: 'Checkboxes' }, { icon: Grid3X3, label: 'Radio Buttons' },
            { icon: Code2, label: 'iFrames' }, { icon: FileText, label: 'Tabs' },
            { icon: Bell, label: 'Toasts' }, { icon: List, label: 'Accordions' },
          ].map((item, i) => (
            <div key={i} data-testid={`auto-highlight-${i}`} className="flex flex-col items-center gap-2 p-4 rounded-xl border bg-white shadow-sm hover:shadow-md transition-shadow">
              <item.icon className="h-6 w-6 text-emerald-600" />
              <span className="text-xs font-medium text-center">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// ONBOARDING FLOW
// ============================================================
function OnboardingFlow() {
  const { onboardingStep, setOnboardingStep, setView, setCustomer, setAccount, setLoading } = useApp();
  const { toast } = useToast();
  const [localData, setLocalData] = useState<Partial<CustomerData>>({
    firstName: '', lastName: '', dob: '', email: '', mobile: '',
    pan: '', aadhaar: '', panFileUrl: '', addressLine: '',
    city: '', state: '', pincode: '', incomeSource: '', salaryRange: '',
    investmentInterests: [], username: '', password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [dedupeModalOpen, setDedupeModalOpen] = useState(false);
  const [customerId, setCustomerId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);
  const [newAccountNumber, setNewAccountNumber] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateField = (field: string, value: unknown) => setLocalData(prev => ({ ...prev, [field]: value }));

  const handleStep1Submit = async () => {
    setIsSubmitting(true);
    try {
      const result = await apiCall('/customer/dedupe-check', 'POST', { firstName: localData.firstName, lastName: localData.lastName, dob: localData.dob });
      if (result.isDuplicate) { setDedupeModalOpen(true); } else {
        const draftResult = await apiCall('/customer/search', 'POST', { firstName: localData.firstName, lastName: localData.lastName, dob: localData.dob });
        setCustomerId(draftResult.customer.id);
        setOnboardingStep(2);
        toast({ title: 'Step 1 Complete', description: 'No duplicate found. Proceeding.' });
      }
    } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message || 'Dedupe check failed', variant: 'destructive' }); }
    finally { setIsSubmitting(false); }
  };

  const handleStep2Submit = async () => {
    setIsSubmitting(true);
    try {
      await apiCall('/customer/address', 'POST', { customerId, addressLine: localData.addressLine, city: localData.city, state: localData.state, pincode: localData.pincode });
      setOnboardingStep(3); toast({ title: 'Step 2 Complete', description: 'Address saved.' });
    } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message || 'Failed', variant: 'destructive' }); }
    finally { setIsSubmitting(false); }
  };

  const handleStep3Submit = async () => {
    setIsSubmitting(true);
    try {
      await apiCall('/customer/email', 'POST', { customerId, email: localData.email });
      setOnboardingStep(4); toast({ title: 'Step 3 Complete', description: 'Email saved.' });
    } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message || 'Failed', variant: 'destructive' }); }
    finally { setIsSubmitting(false); }
  };

  const handleSendOtp = async () => {
    setIsSubmitting(true);
    try {
      const result = await apiCall('/customer/mobile', 'POST', { customerId, mobile: localData.mobile, action: 'send' });
      setGeneratedOtp(result.otp); toast({ title: 'OTP Sent', description: result.message, duration: 10000 });
    } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message || 'Failed', variant: 'destructive' }); }
    finally { setIsSubmitting(false); }
  };

  const handleVerifyOtp = async () => {
    setIsSubmitting(true);
    try {
      await apiCall('/customer/mobile', 'POST', { customerId, mobile: localData.mobile, otp, action: 'verify' });
      setOnboardingStep(5); toast({ title: 'Step 4 Complete', description: 'Mobile verified.' });
    } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message || 'OTP verification failed', variant: 'destructive' }); }
    finally { setIsSubmitting(false); }
  };

  const handleStep5Submit = async () => {
    setIsSubmitting(true);
    try {
      await apiCall('/auth/register', 'POST', { customerId, username: localData.username, password: localData.password });
      setOnboardingStep(6); toast({ title: 'Step 5 Complete', description: 'Registration successful.' });
    } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message || 'Failed', variant: 'destructive' }); }
    finally { setIsSubmitting(false); }
  };

  const handleStep6Submit = async () => {
    setIsSubmitting(true);
    try {
      await apiCall('/customer/kyc', 'POST', { customerId, pan: localData.pan, aadhaar: localData.aadhaar, panFileUrl: localData.panFileUrl });
      setOnboardingStep(7); toast({ title: 'Step 6 Complete', description: 'KYC saved.' });
    } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message || 'Failed', variant: 'destructive' }); }
    finally { setIsSubmitting(false); }
  };

  const handleStep7Submit = async () => {
    setIsSubmitting(true);
    try {
      await apiCall('/customer/financial', 'POST', { customerId, incomeSource: localData.incomeSource, salaryRange: localData.salaryRange, investmentInterests: localData.investmentInterests });
      setOnboardingStep(8); toast({ title: 'Step 7 Complete', description: 'Financial details saved.' });
    } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message || 'Failed', variant: 'destructive' }); }
    finally { setIsSubmitting(false); }
  };

  const handleCreateAccount = async () => {
    setIsSubmitting(true);
    try {
      const result = await apiCall('/account/create', 'POST', { customerId });
      setNewAccountNumber(result.account.accountNumber); setAccountCreated(true);
      toast({ title: '🎉 Account Created!', description: `Account: ${result.account.accountNumber}`, duration: 10000 });
    } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message || 'Failed', variant: 'destructive' }); }
    finally { setIsSubmitting(false); }
  };

  const handleGoToLogin = () => setView('login');
  const handleGoToDashboard = () => {
    if (customerId) {
      apiCall(`/customer/detail?id=${customerId}`, 'GET').then(result => {
        setCustomer(result.customer);
        if (result.customer.accounts?.[0]) setAccount(result.customer.accounts[0]);
        setView('dashboard');
      });
    }
  };

  const renderStepContent = () => {
    switch (onboardingStep) {
      case 1: return (
        <div data-testid="step-1-personal" className="space-y-4">
          <div className="space-y-2"><Label data-testid="label-firstName" htmlFor="firstName">First Name</Label><Input data-testid="input-firstName" id="firstName" placeholder="Enter first name" value={localData.firstName || ''} onChange={e => updateField('firstName', e.target.value)} /></div>
          <div className="space-y-2"><Label data-testid="label-lastName" htmlFor="lastName">Last Name</Label><Input data-testid="input-lastName" id="lastName" placeholder="Enter last name" value={localData.lastName || ''} onChange={e => updateField('lastName', e.target.value)} /></div>
          <div className="space-y-2"><Label data-testid="label-dob" htmlFor="dob">Date of Birth</Label><Input data-testid="input-dob" id="dob" type="date" value={localData.dob || ''} onChange={e => updateField('dob', e.target.value)} /></div>
          <Button data-testid="btn-step1-next" className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleStep1Submit} disabled={isSubmitting || !localData.firstName || !localData.lastName || !localData.dob}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />} Check & Continue
          </Button>
        </div>
      );
      case 2: return (
        <div data-testid="step-2-address" className="space-y-4">
          <div className="space-y-2"><Label data-testid="label-addressLine" htmlFor="addressLine">Address Line</Label><Textarea data-testid="input-addressLine" id="addressLine" placeholder="House No, Street, Area" value={localData.addressLine || ''} onChange={e => updateField('addressLine', e.target.value)} /></div>
          <div className="space-y-2"><Label data-testid="label-state" htmlFor="state">State</Label><Select value={localData.state || ''} onValueChange={v => { updateField('state', v); updateField('city', ''); }}><SelectTrigger data-testid="select-state"><SelectValue placeholder="Select State" /></SelectTrigger><SelectContent>{INDIAN_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label data-testid="label-city" htmlFor="city">City</Label><Select value={localData.city || ''} onValueChange={v => updateField('city', v)} disabled={!localData.state}><SelectTrigger data-testid="select-city"><SelectValue placeholder="Select City" /></SelectTrigger><SelectContent>{(CITIES_BY_STATE[localData.state || ''] || []).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label data-testid="label-pincode" htmlFor="pincode">Pincode</Label><Input data-testid="input-pincode" id="pincode" placeholder="6-digit PIN" maxLength={6} value={localData.pincode || ''} onChange={e => updateField('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))} /></div>
          <div className="flex gap-2">
            <Button data-testid="btn-step2-back" variant="outline" className="flex-1" onClick={() => setOnboardingStep(1)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
            <Button data-testid="btn-step2-next" className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={handleStep2Submit} disabled={isSubmitting || !localData.addressLine || !localData.state || !localData.city || !localData.pincode}>{isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />} Continue</Button>
          </div>
        </div>
      );
      case 3: return (
        <div data-testid="step-3-email" className="space-y-4">
          <div className="space-y-2"><Label data-testid="label-email" htmlFor="email"><Mail className="inline h-4 w-4 mr-1" /> Email Address</Label><Input data-testid="input-email" id="email" type="email" placeholder="you@example.com" value={localData.email || ''} onChange={e => updateField('email', e.target.value)} /></div>
          <div className="flex gap-2">
            <Button data-testid="btn-step3-back" variant="outline" className="flex-1" onClick={() => setOnboardingStep(2)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
            <Button data-testid="btn-step3-next" className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={handleStep3Submit} disabled={isSubmitting || !localData.email}>{isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />} Continue</Button>
          </div>
        </div>
      );
      case 4: return (
        <div data-testid="step-4-mobile" className="space-y-4">
          <div className="space-y-2"><Label data-testid="label-mobile" htmlFor="mobile"><Phone className="inline h-4 w-4 mr-1" /> Mobile Number</Label><div className="flex gap-2"><span className="flex items-center px-3 border rounded-md bg-muted text-sm">+91</span><Input data-testid="input-mobile" id="mobile" placeholder="10-digit number" maxLength={10} value={localData.mobile || ''} onChange={e => updateField('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))} /></div></div>
          <Button data-testid="btn-send-otp" variant="outline" className="w-full" onClick={handleSendOtp} disabled={isSubmitting || !localData.mobile || localData.mobile.length !== 10}>{isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />} Send OTP</Button>
          {generatedOtp && (
            <div data-testid="otp-section" className="space-y-3 p-4 border rounded-lg bg-emerald-50/50">
              <Alert><CheckCircle2 className="h-4 w-4" /><AlertTitle>OTP Sent (Simulated)</AlertTitle><AlertDescription data-testid="otp-display">Your OTP is: <strong>{generatedOtp}</strong></AlertDescription></Alert>
              <div className="space-y-2"><Label data-testid="label-otp" htmlFor="otp">Enter OTP</Label><Input data-testid="input-otp" id="otp" placeholder="6-digit OTP" maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} /></div>
              <Button data-testid="btn-verify-otp" className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleVerifyOtp} disabled={isSubmitting || otp.length !== 6}>{isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Shield className="mr-2 h-4 w-4" />} Verify OTP</Button>
            </div>
          )}
          <div className="flex gap-2"><Button data-testid="btn-step4-back" variant="outline" className="flex-1" onClick={() => setOnboardingStep(3)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button></div>
        </div>
      );
      case 5: return (
        <div data-testid="step-5-credentials" className="space-y-4">
          <div className="space-y-2"><Label data-testid="label-username" htmlFor="username">Username</Label><Input data-testid="input-username" id="username" placeholder="Min 4 characters" value={localData.username || ''} onChange={e => updateField('username', e.target.value)} /></div>
          <div className="space-y-2"><Label data-testid="label-password" htmlFor="password">Password</Label><div className="relative"><Input data-testid="input-password" id="password" type={showPassword ? 'text' : 'password'} placeholder="Min 6 characters" value={localData.password || ''} onChange={e => updateField('password', e.target.value)} /><Button data-testid="btn-toggle-password" type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div></div>
          <div className="flex gap-2">
            <Button data-testid="btn-step5-back" variant="outline" className="flex-1" onClick={() => setOnboardingStep(4)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
            <Button data-testid="btn-step5-next" className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={handleStep5Submit} disabled={isSubmitting || !localData.username || !localData.password || localData.username.length < 4 || localData.password.length < 6}>{isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />} Register</Button>
          </div>
        </div>
      );
      case 6: return (
        <div data-testid="step-6-kyc" className="space-y-4">
          <div className="space-y-2"><Label data-testid="label-pan" htmlFor="pan">PAN Card Number</Label><Input data-testid="input-pan" id="pan" placeholder="ABCDE1234F" maxLength={10} value={localData.pan || ''} onChange={e => updateField('pan', e.target.value.toUpperCase().slice(0, 10))} /></div>
          <div className="space-y-2"><Label data-testid="label-aadhaar" htmlFor="aadhaar">Aadhaar Number</Label><Input data-testid="input-aadhaar" id="aadhaar" placeholder="12-digit Aadhaar" maxLength={12} value={localData.aadhaar || ''} onChange={e => updateField('aadhaar', e.target.value.replace(/\D/g, '').slice(0, 12))} /></div>
          <div className="space-y-2"><Label data-testid="label-pan-file">PAN Card Upload</Label><div data-testid="file-upload-area" className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-emerald-500 transition-colors" onClick={() => fileInputRef.current?.click()}><CreditCard className="h-8 w-8 mx-auto mb-2 text-muted-foreground" /><p className="text-sm text-muted-foreground" data-testid="file-upload-text">{localData.panFileUrl ? `✓ ${localData.panFileUrl}` : 'Click to upload PAN card'}</p><input data-testid="input-pan-file" ref={fileInputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) updateField('panFileUrl', file.name); }} /></div></div>
          <div data-testid="kyc-iframe-section" className="space-y-2"><Label>KYC Verification (iFrame)</Label><div data-testid="kyc-iframe" className="border rounded-lg overflow-hidden" style={{ height: '120px' }}><iframe data-testid="kyc-iframe-element" srcDoc={`<html><body style="font-family:system-ui;padding:16px;background:#f0fdf4;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;margin:0;"><h3 style="margin:0 0 8px;color:#16a34a;">✓ KYC Verification Partner</h3><p style="margin:0;color:#6b7280;font-size:12px;">Identity verification powered by SDET Bank KYC Services</p></body></html>`} title="KYC Verification" style={{ width: '100%', height: '100%', border: 'none' }} /></div></div>
          <div data-testid="terms-section"><Tabs defaultValue="terms"><TabsList className="w-full"><TabsTrigger data-testid="tab-terms" value="terms" className="flex-1">Terms & Conditions</TabsTrigger><TabsTrigger data-testid="tab-privacy" value="privacy" className="flex-1">Privacy Policy</TabsTrigger></TabsList><TabsContent data-testid="tab-content-terms" value="terms" className="border rounded-lg p-4 mt-2 max-h-32 overflow-y-auto text-xs text-muted-foreground"><p>1. By proceeding, you agree to the terms of service of SDET Bank.</p><p>2. All information is subject to verification.</p><p>3. Account is subject to KYC/AML verification as per RBI guidelines.</p></TabsContent><TabsContent data-testid="tab-content-privacy" value="privacy" className="border rounded-lg p-4 mt-2 max-h-32 overflow-y-auto text-xs text-muted-foreground"><p>We collect and process your data in accordance with the IT Act, 2000. Your data is encrypted and stored securely.</p></TabsContent></Tabs></div>
          <div className="flex gap-2">
            <Button data-testid="btn-step6-back" variant="outline" className="flex-1" onClick={() => setOnboardingStep(5)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
            <Button data-testid="btn-step6-next" className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={handleStep6Submit} disabled={isSubmitting || !localData.pan || !localData.aadhaar}>{isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />} Continue</Button>
          </div>
        </div>
      );
      case 7: return (
        <div data-testid="step-7-financial" className="space-y-4">
          <div className="space-y-2"><Label data-testid="label-incomeSource" htmlFor="incomeSource">Source of Income</Label><Select value={localData.incomeSource || ''} onValueChange={v => updateField('incomeSource', v)}><SelectTrigger data-testid="select-incomeSource"><SelectValue placeholder="Select income source" /></SelectTrigger><SelectContent>{INCOME_SOURCES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label data-testid="label-salaryRange" htmlFor="salaryRange">Salary Range</Label><Select value={localData.salaryRange || ''} onValueChange={v => updateField('salaryRange', v)}><SelectTrigger data-testid="select-salaryRange"><SelectValue placeholder="Select salary range" /></SelectTrigger><SelectContent>{SALARY_RANGES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label data-testid="label-investmentInterests">Investment Interests (Multi-select)</Label><div data-testid="investment-checkboxes" className="grid grid-cols-2 gap-2 p-3 border rounded-lg max-h-48 overflow-y-auto">{INVESTMENT_INTERESTS.map(interest => (<div key={interest} className="flex items-center space-x-2"><Checkbox data-testid={`checkbox-${interest.toLowerCase().replace(/\s+/g, '-')}`} id={`inv-${interest}`} checked={(localData.investmentInterests || []).includes(interest)} onCheckedChange={(checked) => { const current = localData.investmentInterests || []; updateField('investmentInterests', checked ? [...current, interest] : current.filter((i: string) => i !== interest)); }} /><Label htmlFor={`inv-${interest}`} className="text-sm font-normal cursor-pointer">{interest}</Label></div>))}</div></div>
          <div className="flex gap-2">
            <Button data-testid="btn-step7-back" variant="outline" className="flex-1" onClick={() => setOnboardingStep(6)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
            <Button data-testid="btn-step7-next" className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={handleStep7Submit} disabled={isSubmitting || !localData.incomeSource || !localData.salaryRange}>{isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />} Continue</Button>
          </div>
        </div>
      );
      case 8: return (
        <div data-testid="step-8-account-creation" className="space-y-6 text-center">
          {accountCreated ? (
            <div data-testid="account-success" className="space-y-4">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto"><CheckCircle2 className="h-10 w-10 text-emerald-600" /></div>
              <h2 className="text-2xl font-bold text-emerald-700">Account Created Successfully!</h2>
              <div data-testid="account-number-display" className="p-4 border-2 border-emerald-200 rounded-lg bg-emerald-50"><p className="text-sm text-muted-foreground">Your Account Number</p><p className="text-3xl font-mono font-bold text-emerald-700">{newAccountNumber}</p></div>
              <Button data-testid="btn-go-dashboard" className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleGoToDashboard}><HomeIcon className="mr-2 h-4 w-4" /> Go to Dashboard</Button>
            </div>
          ) : (
            <div data-testid="account-creation-form" className="space-y-4">
              <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg"><Building2 className="h-8 w-8" /></div>
              <h2 className="text-xl font-semibold">Ready to Create Your Account</h2>
              <p className="text-muted-foreground">All details verified. Click below to create your savings account.</p>
              <Button data-testid="btn-create-account" className="w-full bg-emerald-600 hover:bg-emerald-700" size="lg" onClick={handleCreateAccount} disabled={isSubmitting}>{isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Landmark className="mr-2 h-4 w-4" />}Create Savings Account</Button>
            </div>
          )}
        </div>
      );
      default: return null;
    }
  };

  return (
    <div data-testid="onboarding-flow" className="max-w-lg mx-auto py-8">
      <Card className="shadow-xl border-0">
        <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
          <CardTitle data-testid="onboarding-title" className="text-center text-white">Open Your Account</CardTitle>
          <CardDescription className="text-center text-emerald-100">Step {onboardingStep} of 8 — {ONBOARDING_STEPS[onboardingStep - 1]?.label}</CardDescription>
          <Progress data-testid="onboarding-progress" value={(onboardingStep / 8) * 100} className="mt-2 h-2" />
        </CardHeader>
        <CardContent className="pt-6">{isSubmitting && onboardingStep !== 8 ? <LoadingSpinner text="Processing..." /> : renderStepContent()}</CardContent>
      </Card>
      <Dialog open={dedupeModalOpen} onOpenChange={setDedupeModalOpen}><DialogContent data-testid="dedupe-modal"><DialogHeader><DialogTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-yellow-500" />Customer Already Exists</DialogTitle><DialogDescription>A customer with the same name and date of birth already exists. Please login.</DialogDescription></DialogHeader><DialogFooter><Button data-testid="btn-dedupe-login" className="bg-emerald-600 hover:bg-emerald-700" onClick={handleGoToLogin}><LogIn className="mr-2 h-4 w-4" /> Go to Login</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}

// ============================================================
// LOGIN PAGE (Enhanced)
// ============================================================
function LoginPage() {
  const { setView, setCustomer, setAccount } = useApp();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      const result = await apiCall('/auth/login', 'POST', { username, password });
      if (result.needsOnboarding) { toast({ title: 'Onboarding Incomplete', description: result.message, variant: 'destructive' }); return; }
      setCustomer(result.customer);
      if (result.account) setAccount(result.account);
      toast({ title: 'Welcome!', description: `Logged in as ${result.customer.firstName} ${result.customer.lastName}` });
      setView('dashboard');
    } catch (err: unknown) { toast({ title: 'Login Failed', description: (err as { message?: string }).message || 'Invalid credentials', variant: 'destructive' }); }
    finally { setIsLoading(false); }
  };

  return (
    <div data-testid="login-page" className="max-w-md mx-auto py-12">
      <Card className="shadow-xl border-0">
        <CardHeader className="text-center bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
          <div className="h-14 w-14 mx-auto mb-3 rounded-2xl bg-white/20 flex items-center justify-center"><Landmark className="h-8 w-8 text-white" /></div>
          <CardTitle data-testid="login-title" className="text-white">Login to SDET Bank</CardTitle>
          <CardDescription className="text-emerald-100">Enter your credentials to access your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2"><Label data-testid="label-login-username" htmlFor="login-username">Username</Label><Input data-testid="input-login-username" id="login-username" placeholder="Enter username" value={username} onChange={e => setUsername(e.target.value)} /></div>
          <div className="space-y-2"><Label data-testid="label-login-password" htmlFor="login-password">Password</Label><div className="relative"><Input data-testid="input-login-password" id="login-password" type={showPassword ? 'text' : 'password'} placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} /><Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowPassword(!showPassword)} data-testid="btn-login-toggle-password">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div></div>
          <Button data-testid="btn-login" className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleLogin} disabled={isLoading || !username || !password}>{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}Login</Button>
          <div className="text-center"><Button data-testid="btn-goto-register" variant="link" onClick={() => setView('onboarding')}>Don&apos;t have an account? Register here</Button></div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// DASHBOARD (Enhanced)
// ============================================================
function DashboardPage() {
  const { customer, account, setView } = useApp();
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<TransactionData[]>([]);
  const [txPage, setTxPage] = useState(1);
  const [txTotalPages, setTxTotalPages] = useState(1);
  const [isLoadingTx, setIsLoadingTx] = useState(false);

  const fetchTransactions = async (page: number) => {
    if (!account) return;
    setIsLoadingTx(true);
    try { const result = await apiCall(`/transactions/list?accountId=${account.id}&page=${page}&limit=5`, 'GET'); setTransactions(result.transactions); setTxTotalPages(result.pagination.totalPages); setTxPage(page); }
    catch { toast({ title: 'Error', description: 'Failed to load transactions', variant: 'destructive' }); }
    finally { setIsLoadingTx(false); }
  };

  useEffect(() => { fetchTransactions(1); }, [account?.id]);

  const formatAmount = (amount: number, type: string) => `${type === 'withdraw' || type === 'transfer' ? '-' : '+'}₹${new Intl.NumberFormat('en-IN').format(amount)}`;

  return (
    <div data-testid="dashboard-page" className="max-w-5xl mx-auto py-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card data-testid="account-info-card" className="shadow-lg border-0">
          <CardHeader className="pb-2"><CardDescription>Account Number</CardDescription><CardTitle data-testid="account-number" className="text-xl font-mono">{account?.accountNumber || 'N/A'}</CardTitle></CardHeader>
          <CardContent><Badge data-testid="account-status" className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">{account?.status || 'N/A'}</Badge><span className="ml-2 text-sm text-muted-foreground">{account?.accountType || 'SAVINGS'}</span></CardContent>
        </Card>
        <Card data-testid="balance-card" className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-xl border-0">
          <CardHeader className="pb-2"><CardDescription className="text-emerald-200">Available Balance</CardDescription><CardTitle data-testid="balance-amount" className="text-3xl text-white">₹{account?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}</CardTitle></CardHeader>
          <CardContent><p className="text-xs text-emerald-200">As of {new Date().toLocaleDateString('en-IN')}</p></CardContent>
        </Card>
        <Card data-testid="customer-info-card" className="shadow-lg border-0">
          <CardHeader className="pb-2"><CardDescription>Welcome</CardDescription><CardTitle data-testid="customer-name" className="text-lg">{customer?.firstName} {customer?.lastName}</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground"><p data-testid="customer-email">{customer?.email}</p><p data-testid="customer-mobile">{customer?.mobile}</p></CardContent>
        </Card>
      </div>
      <div data-testid="quick-actions" className="grid grid-cols-4 gap-4">
        {[
          { view: 'deposit' as const, icon: ArrowDownCircle, label: 'Deposit', color: 'text-emerald-600' },
          { view: 'withdraw' as const, icon: ArrowUpCircle, label: 'Withdraw', color: 'text-red-600' },
          { view: 'transfer' as const, icon: Send, label: 'Transfer', color: 'text-blue-600' },
          { view: 'automation' as const, icon: Code2, label: 'Automation', color: 'text-purple-600' },
        ].map(a => (
          <Button key={a.view} data-testid={`quick-${a.view}`} variant="outline" className="h-20 flex flex-col gap-1 hover:shadow-lg transition-shadow" onClick={() => setView(a.view)}>
            <a.icon className={`h-6 w-6 ${a.color}`} /><span className="text-xs">{a.label}</span>
          </Button>
        ))}
      </div>
      <Card data-testid="transactions-card" className="shadow-lg border-0">
        <CardHeader><div className="flex items-center justify-between"><CardTitle>Recent Transactions</CardTitle><Button data-testid="btn-refresh-transactions" variant="ghost" size="sm" onClick={() => fetchTransactions(txPage)}><RefreshCw className="h-4 w-4" /></Button></div></CardHeader>
        <CardContent>
          {isLoadingTx ? <LoadingSpinner text="Loading..." /> : transactions.length === 0 ? <p data-testid="no-transactions" className="text-center text-muted-foreground py-8">No transactions yet</p> : (
            <><Table data-testid="transactions-table"><TableHeader><TableRow><TableHead>Txn ID</TableHead><TableHead>Type</TableHead><TableHead>Amount</TableHead><TableHead>Description</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
              <TableBody>{transactions.map(tx => (<TableRow key={tx.id} data-testid={`transaction-row-${tx.txnId}`}><TableCell data-testid={`tx-id-${tx.txnId}`} className="font-mono text-xs">{tx.txnId.slice(0, 12)}</TableCell><TableCell><Badge data-testid={`tx-type-${tx.txnId}`} variant={tx.type === 'deposit' ? 'default' : tx.type === 'withdraw' ? 'secondary' : 'outline'}>{tx.type}</Badge></TableCell><TableCell data-testid={`tx-amount-${tx.txnId}`} className={tx.type === 'deposit' ? 'text-emerald-600 font-semibold' : 'text-red-600 font-semibold'}>{formatAmount(tx.amount, tx.type)}</TableCell><TableCell data-testid={`tx-desc-${tx.txnId}`} className="text-sm">{tx.description}</TableCell><TableCell><Badge data-testid={`tx-status-${tx.txnId}`} variant={tx.status === 'SUCCESS' ? 'default' : 'destructive'}>{tx.status}</Badge></TableCell><TableCell data-testid={`tx-date-${tx.txnId}`} className="text-xs">{new Date(tx.createdAt).toLocaleDateString('en-IN')}</TableCell></TableRow>))}</TableBody></Table>
              <div data-testid="pagination" className="flex items-center justify-center gap-2 mt-4">
                <Button data-testid="btn-prev-page" variant="outline" size="sm" disabled={txPage <= 1} onClick={() => fetchTransactions(txPage - 1)}><ChevronLeft className="h-4 w-4" /> Prev</Button>
                <span data-testid="page-info" className="text-sm text-muted-foreground">Page {txPage} of {txTotalPages}</span>
                <Button data-testid="btn-next-page" variant="outline" size="sm" disabled={txPage >= txTotalPages} onClick={() => fetchTransactions(txPage + 1)}>Next <ChevronRight className="h-4 w-4" /></Button>
              </div></>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// DEPOSIT / WITHDRAW / TRANSFER (Enhanced)
// ============================================================
function DepositPage() {
  const { account, setAccount } = useApp(); const { toast } = useToast();
  const [amount, setAmount] = useState(''); const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false); const [lastTxn, setLastTxn] = useState<{ txnId: string; newBalance: number } | null>(null);
  const handleDeposit = async () => {
    setIsLoading(true);
    try { const result = await apiCall('/transaction/deposit', 'POST', { accountId: account?.id, amount: parseFloat(amount), description: description || 'Cash Deposit' }); setLastTxn(result.transaction); setAccount({ ...account!, balance: result.transaction.newBalance }); toast({ title: 'Deposit Successful', description: `₹${parseFloat(amount).toLocaleString('en-IN')} deposited` }); setAmount(''); setDescription(''); }
    catch (err: unknown) { toast({ title: 'Deposit Failed', description: (err as { message?: string }).message || 'Failed', variant: 'destructive' }); }
    finally { setIsLoading(false); }
  };
  return (<div data-testid="deposit-page" className="max-w-md mx-auto py-8"><Card className="shadow-xl border-0"><CardHeader className="text-center bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg"><ArrowDownCircle className="h-12 w-12 mx-auto mb-2" /><CardTitle data-testid="deposit-title" className="text-white">Deposit Money</CardTitle><CardDescription className="text-emerald-100">Balance: ₹{account?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</CardDescription></CardHeader><CardContent className="space-y-4 pt-6"><div className="space-y-2"><Label data-testid="label-deposit-amount" htmlFor="deposit-amount">Amount (₹)</Label><Input data-testid="input-deposit-amount" id="deposit-amount" type="number" min="1" max="1000000" placeholder="Enter amount" value={amount} onChange={e => setAmount(e.target.value)} /></div><div className="space-y-2"><Label data-testid="label-deposit-desc" htmlFor="deposit-desc">Description</Label><Input data-testid="input-deposit-desc" id="deposit-desc" placeholder="Optional" value={description} onChange={e => setDescription(e.target.value)} /></div><Button data-testid="btn-deposit" className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleDeposit} disabled={isLoading || !amount || parseFloat(amount) <= 0}>{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowDownCircle className="mr-2 h-4 w-4" />}Deposit ₹{amount ? parseFloat(amount).toLocaleString('en-IN') : '0'}</Button>{lastTxn && <Alert data-testid="deposit-success-alert" className="border-emerald-200 bg-emerald-50"><CheckCircle2 className="h-4 w-4 text-emerald-600" /><AlertTitle className="text-emerald-800">Deposit Successful!</AlertTitle><AlertDescription className="text-emerald-700">Txn ID: {lastTxn.txnId}<br />New Balance: ₹{lastTxn.newBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</AlertDescription></Alert>}</CardContent></Card></div>);
}

function WithdrawPage() {
  const { account, setAccount } = useApp(); const { toast } = useToast();
  const [amount, setAmount] = useState(''); const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false); const [lastTxn, setLastTxn] = useState<{ txnId: string; newBalance: number } | null>(null); const [error, setError] = useState('');
  const handleWithdraw = async () => {
    setIsLoading(true); setError('');
    try { const result = await apiCall('/transaction/withdraw', 'POST', { accountId: account?.id, amount: parseFloat(amount), description: description || 'ATM Withdrawal' }); setLastTxn(result.transaction); setAccount({ ...account!, balance: result.transaction.newBalance }); toast({ title: 'Withdrawal Successful', description: `₹${parseFloat(amount).toLocaleString('en-IN')} withdrawn` }); setAmount(''); setDescription(''); }
    catch (err: unknown) { const e = err as { message?: string }; setError(e.message || 'Failed'); toast({ title: 'Failed', description: e.message, variant: 'destructive' }); }
    finally { setIsLoading(false); }
  };
  return (<div data-testid="withdraw-page" className="max-w-md mx-auto py-8"><Card className="shadow-xl border-0"><CardHeader className="text-center bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-t-lg"><ArrowUpCircle className="h-12 w-12 mx-auto mb-2" /><CardTitle data-testid="withdraw-title" className="text-white">Withdraw Money</CardTitle><CardDescription className="text-red-100">Balance: ₹{account?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</CardDescription></CardHeader><CardContent className="space-y-4 pt-6"><div className="space-y-2"><Label data-testid="label-withdraw-amount" htmlFor="withdraw-amount">Amount (₹)</Label><Input data-testid="input-withdraw-amount" id="withdraw-amount" type="number" min="1" max="500000" placeholder="Enter amount" value={amount} onChange={e => setAmount(e.target.value)} /></div><div className="space-y-2"><Label data-testid="label-withdraw-desc" htmlFor="withdraw-desc">Description</Label><Input data-testid="input-withdraw-desc" id="withdraw-desc" placeholder="Optional" value={description} onChange={e => setDescription(e.target.value)} /></div><Button data-testid="btn-withdraw" className="w-full bg-red-600 hover:bg-red-700" onClick={handleWithdraw} disabled={isLoading || !amount || parseFloat(amount) <= 0}>{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowUpCircle className="mr-2 h-4 w-4" />}Withdraw ₹{amount ? parseFloat(amount).toLocaleString('en-IN') : '0'}</Button>{error && <Alert data-testid="withdraw-error-alert" variant="destructive"><XCircle className="h-4 w-4" /><AlertTitle>Failed</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}{lastTxn && <Alert data-testid="withdraw-success-alert" className="border-emerald-200 bg-emerald-50"><CheckCircle2 className="h-4 w-4 text-emerald-600" /><AlertTitle className="text-emerald-800">Successful!</AlertTitle><AlertDescription className="text-emerald-700">Txn ID: {lastTxn.txnId}<br />New Balance: ₹{lastTxn.newBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</AlertDescription></Alert>}</CardContent></Card></div>);
}

function TransferPage() {
  const { account, setAccount } = useApp(); const { toast } = useToast();
  const [toAccountNumber, setToAccountNumber] = useState(''); const [amount, setAmount] = useState('');
  const [description, setDescription] = useState(''); const [isLoading, setIsLoading] = useState(false);
  const [lastTxn, setLastTxn] = useState<{ txnId: string; newBalance: number } | null>(null); const [error, setError] = useState('');
  const handleTransfer = async () => {
    setIsLoading(true); setError('');
    try { const result = await apiCall('/transaction/transfer', 'POST', { fromAccountId: account?.id, toAccountNumber, amount: parseFloat(amount), description: description || 'NEFT Transfer' }); setLastTxn(result.transaction); setAccount({ ...account!, balance: result.transaction.newBalance }); toast({ title: 'Transfer Successful', description: `₹${parseFloat(amount).toLocaleString('en-IN')} sent` }); setAmount(''); setToAccountNumber(''); setDescription(''); }
    catch (err: unknown) { const e = err as { message?: string }; setError(e.message || 'Failed'); toast({ title: 'Failed', description: e.message, variant: 'destructive' }); }
    finally { setIsLoading(false); }
  };
  return (<div data-testid="transfer-page" className="max-w-md mx-auto py-8"><Card className="shadow-xl border-0"><CardHeader className="text-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg"><Send className="h-12 w-12 mx-auto mb-2" /><CardTitle data-testid="transfer-title" className="text-white">Transfer Money</CardTitle><CardDescription className="text-blue-100">Balance: ₹{account?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</CardDescription></CardHeader><CardContent className="space-y-4 pt-6"><div className="space-y-2"><Label data-testid="label-beneficiary-account" htmlFor="beneficiary-account">Beneficiary Account Number</Label><Input data-testid="input-beneficiary-account" id="beneficiary-account" placeholder="10-digit account number" maxLength={10} value={toAccountNumber} onChange={e => setToAccountNumber(e.target.value)} /></div><div className="space-y-2"><Label data-testid="label-transfer-amount" htmlFor="transfer-amount">Amount (₹)</Label><Input data-testid="input-transfer-amount" id="transfer-amount" type="number" min="1" max="500000" placeholder="Enter amount" value={amount} onChange={e => setAmount(e.target.value)} /></div><div className="space-y-2"><Label data-testid="label-transfer-desc" htmlFor="transfer-desc">Description</Label><Input data-testid="input-transfer-desc" id="transfer-desc" placeholder="Optional" value={description} onChange={e => setDescription(e.target.value)} /></div><Button data-testid="btn-transfer" className="w-full bg-blue-600 hover:bg-blue-700" onClick={handleTransfer} disabled={isLoading || !toAccountNumber || !amount || parseFloat(amount) <= 0}>{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}Transfer ₹{amount ? parseFloat(amount).toLocaleString('en-IN') : '0'}</Button>{error && <Alert data-testid="transfer-error-alert" variant="destructive"><XCircle className="h-4 w-4" /><AlertTitle>Failed</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}{lastTxn && <Alert data-testid="transfer-success-alert" className="border-emerald-200 bg-emerald-50"><CheckCircle2 className="h-4 w-4 text-emerald-600" /><AlertTitle className="text-emerald-800">Successful!</AlertTitle><AlertDescription className="text-emerald-700">Txn ID: {lastTxn.txnId}<br />New Balance: ₹{lastTxn.newBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</AlertDescription></Alert>}</CardContent></Card></div>);
}

// ============================================================
// PROFILE (Enhanced)
// ============================================================
function ProfilePage() {
  const { customer, setCustomer } = useApp(); const { toast } = useToast(); const { logout } = useApp();
  const [editMode, setEditMode] = useState<string | null>(null); const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false); const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const startEdit = (field: string, value: string) => { setEditMode(field); setEditValues({ ...editValues, [field]: value }); };
  const cancelEdit = () => setEditMode(null);
  const saveName = async () => { setIsLoading(true); try { await apiCall('/customer/name', 'PATCH', { customerId: customer?.id, firstName: editValues.firstName || customer?.firstName, lastName: editValues.lastName || customer?.lastName }); setCustomer({ ...customer!, firstName: editValues.firstName || customer?.firstName, lastName: editValues.lastName || customer?.lastName }); toast({ title: 'Updated', description: 'Name updated.' }); setEditMode(null); } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message, variant: 'destructive' }); } finally { setIsLoading(false); } };
  const saveDob = async () => { setIsLoading(true); try { await apiCall('/customer/dob', 'PATCH', { customerId: customer?.id, dob: editValues.dob }); setCustomer({ ...customer!, dob: editValues.dob }); toast({ title: 'Updated', description: 'DOB updated.' }); setEditMode(null); } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message, variant: 'destructive' }); } finally { setIsLoading(false); } };
  const saveAddress = async () => { setIsLoading(true); try { await apiCall('/customer/address', 'PATCH', { customerId: customer?.id, addressLine: editValues.addressLine || customer?.addressLine, city: editValues.city || customer?.city, state: editValues.state || customer?.state, pincode: editValues.pincode || customer?.pincode }); setCustomer({ ...customer!, addressLine: editValues.addressLine || customer?.addressLine, city: editValues.city || customer?.city, state: editValues.state || customer?.state, pincode: editValues.pincode || customer?.pincode }); toast({ title: 'Updated', description: 'Address updated.' }); setEditMode(null); } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message, variant: 'destructive' }); } finally { setIsLoading(false); } };
  const handleDelete = async () => { setIsLoading(true); try { await apiCall(`/customer/detail?id=${customer?.id}`, 'DELETE'); toast({ title: 'Account Deleted', description: 'Your account has been permanently deleted.' }); logout(); } catch (err: unknown) { toast({ title: 'Error', description: (err as { message?: string }).message, variant: 'destructive' }); } finally { setIsLoading(false); setDeleteDialogOpen(false); } };

  return (
    <div data-testid="profile-page" className="max-w-2xl mx-auto py-8 space-y-6">
      <Card className="shadow-xl border-0"><CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg"><CardTitle data-testid="profile-title" className="flex items-center gap-2 text-white"><User className="h-5 w-5" /> Profile & Self-Service</CardTitle><CardDescription className="text-emerald-100">View and update your details</CardDescription></CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div data-testid="profile-name-section" className="space-y-2"><div className="flex items-center justify-between"><Label className="text-base font-semibold">Name</Label>{editMode !== 'name' && <Button data-testid="btn-edit-name" variant="ghost" size="sm" onClick={() => startEdit('name', '')}><Edit className="h-4 w-4 mr-1" /> Edit</Button>}</div>{editMode === 'name' ? <div className="space-y-2"><Input data-testid="edit-firstName" placeholder="First Name" value={editValues.firstName ?? customer?.firstName ?? ''} onChange={e => setEditValues({ ...editValues, firstName: e.target.value })} /><Input data-testid="edit-lastName" placeholder="Last Name" value={editValues.lastName ?? customer?.lastName ?? ''} onChange={e => setEditValues({ ...editValues, lastName: e.target.value })} /><div className="flex gap-2"><Button data-testid="btn-save-name" size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={saveName} disabled={isLoading}>{isLoading ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Save className="mr-1 h-3 w-3" />}Save</Button><Button data-testid="btn-cancel-name" size="sm" variant="outline" onClick={cancelEdit}>Cancel</Button></div></div> : <p data-testid="display-name" className="text-sm">{customer?.firstName} {customer?.lastName}</p>}</div>
        <Separator />
        <div data-testid="profile-dob-section" className="space-y-2"><div className="flex items-center justify-between"><Label className="text-base font-semibold">Date of Birth</Label>{editMode !== 'dob' && <Button data-testid="btn-edit-dob" variant="ghost" size="sm" onClick={() => startEdit('dob', customer?.dob || '')}><Edit className="h-4 w-4 mr-1" /> Edit</Button>}</div>{editMode === 'dob' ? <div className="space-y-2"><Input data-testid="edit-dob" type="date" value={editValues.dob || ''} onChange={e => setEditValues({ ...editValues, dob: e.target.value })} /><div className="flex gap-2"><Button data-testid="btn-save-dob" size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={saveDob} disabled={isLoading}>{isLoading ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Save className="mr-1 h-3 w-3" />}Save</Button><Button data-testid="btn-cancel-dob" size="sm" variant="outline" onClick={cancelEdit}>Cancel</Button></div></div> : <p data-testid="display-dob" className="text-sm">{customer?.dob || 'Not set'}</p>}</div>
        <Separator />
        <div data-testid="profile-email-section" className="space-y-2"><Label className="text-base font-semibold">Email</Label><p data-testid="display-email" className="text-sm">{customer?.email}</p></div>
        <Separator />
        <div data-testid="profile-mobile-section" className="space-y-2"><Label className="text-base font-semibold">Mobile</Label><p data-testid="display-mobile" className="text-sm">{customer?.mobile}</p></div>
        <Separator />
        <div data-testid="profile-address-section" className="space-y-2"><div className="flex items-center justify-between"><Label className="text-base font-semibold">Address</Label>{editMode !== 'address' && <Button data-testid="btn-edit-address" variant="ghost" size="sm" onClick={() => startEdit('address', '')}><Edit className="h-4 w-4 mr-1" /> Edit</Button>}</div>{editMode === 'address' ? <div className="space-y-2"><Textarea data-testid="edit-addressLine" placeholder="Address Line" value={editValues.addressLine ?? customer?.addressLine ?? ''} onChange={e => setEditValues({ ...editValues, addressLine: e.target.value })} /><Input data-testid="edit-city" placeholder="City" value={editValues.city ?? customer?.city ?? ''} onChange={e => setEditValues({ ...editValues, city: e.target.value })} /><Input data-testid="edit-state" placeholder="State" value={editValues.state ?? customer?.state ?? ''} onChange={e => setEditValues({ ...editValues, state: e.target.value })} /><Input data-testid="edit-pincode" placeholder="Pincode" value={editValues.pincode ?? customer?.pincode ?? ''} onChange={e => setEditValues({ ...editValues, pincode: e.target.value })} /><div className="flex gap-2"><Button data-testid="btn-save-address" size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={saveAddress} disabled={isLoading}>{isLoading ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Save className="mr-1 h-3 w-3" />}Save</Button><Button data-testid="btn-cancel-address" size="sm" variant="outline" onClick={cancelEdit}>Cancel</Button></div></div> : <p data-testid="display-address" className="text-sm">{customer?.addressLine}, {customer?.city}, {customer?.state} - {customer?.pincode}</p>}</div>
        <Separator />
        <div data-testid="danger-zone" className="space-y-2 p-4 border border-red-200 rounded-lg bg-red-50"><Label className="text-base font-semibold text-red-700">Danger Zone</Label><p className="text-sm text-red-600">Delete your account permanently.</p><Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}><DialogTrigger asChild><Button data-testid="btn-delete-account" variant="destructive" size="sm"><Trash2 className="mr-1 h-4 w-4" /> Delete Account</Button></DialogTrigger><DialogContent data-testid="delete-confirm-modal"><DialogHeader><DialogTitle>Are you absolutely sure?</DialogTitle><DialogDescription>This action cannot be undone.</DialogDescription></DialogHeader><DialogFooter><Button data-testid="btn-cancel-delete" variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button><Button data-testid="btn-confirm-delete" variant="destructive" onClick={handleDelete} disabled={isLoading}>{isLoading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1 h-4 w-4" />}Delete</Button></DialogFooter></DialogContent></Dialog></div>
      </CardContent></Card>
    </div>
  );
}

// ============================================================
// API DOCS PAGE
// ============================================================
function ApiDocsPage() {
  const { setView } = useApp();
  const endpoints = [
    { method: 'POST', path: '/api/customer/dedupe-check', desc: 'Check for duplicate customer' },
    { method: 'POST', path: '/api/customer/search', desc: 'Create draft customer' },
    { method: 'POST', path: '/api/customer/address', desc: 'Save/update address' },
    { method: 'POST', path: '/api/customer/email', desc: 'Save email' },
    { method: 'POST', path: '/api/customer/mobile', desc: 'Save mobile + OTP' },
    { method: 'POST', path: '/api/auth/register', desc: 'Register credentials' },
    { method: 'POST', path: '/api/auth/login', desc: 'Login' },
    { method: 'POST', path: '/api/customer/kyc', desc: 'Save KYC details' },
    { method: 'POST', path: '/api/customer/financial', desc: 'Save financial details' },
    { method: 'POST', path: '/api/account/create', desc: 'Create bank account' },
    { method: 'POST', path: '/api/transaction/deposit', desc: 'Deposit money' },
    { method: 'POST', path: '/api/transaction/withdraw', desc: 'Withdraw money' },
    { method: 'POST', path: '/api/transaction/transfer', desc: 'Transfer money' },
    { method: 'GET', path: '/api/customer/detail?id=', desc: 'Get customer details' },
    { method: 'PATCH', path: '/api/customer/name', desc: 'Update name' },
    { method: 'PATCH', path: '/api/customer/dob', desc: 'Update DOB' },
    { method: 'DELETE', path: '/api/customer/detail?id=', desc: 'Delete customer' },
    { method: 'GET', path: '/api/account/detail?id=', desc: 'Get account details' },
    { method: 'GET', path: '/api/transactions/list?accountId=', desc: 'Get transactions (paginated)' },
    { method: 'POST', path: '/api/seed', desc: 'Seed test data' },
  ];
  const methodColor = (method: string) => { switch (method) { case 'GET': return 'bg-emerald-100 text-emerald-800'; case 'POST': return 'bg-blue-100 text-blue-800'; case 'PATCH': return 'bg-yellow-100 text-yellow-800'; case 'DELETE': return 'bg-red-100 text-red-800'; default: return 'bg-gray-100 text-gray-800'; } };
  return (
    <div data-testid="api-docs-page" className="max-w-5xl mx-auto py-8">
      <Card className="shadow-xl border-0"><CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg"><div className="flex items-center justify-between"><div><CardTitle data-testid="api-docs-title" className="flex items-center gap-2 text-white"><FileText className="h-5 w-5" /> SDET Bank API Documentation</CardTitle><CardDescription className="text-emerald-100">All available REST API endpoints</CardDescription></div><Button data-testid="btn-back-from-docs" variant="outline" size="sm" className="text-white border-white/30 hover:bg-white/10" onClick={() => setView('landing')}><ArrowLeft className="mr-1 h-4 w-4" /> Back</Button></div></CardHeader>
      <CardContent className="pt-6"><Table data-testid="api-endpoints-table"><TableHeader><TableRow><TableHead>Method</TableHead><TableHead>Endpoint</TableHead><TableHead>Description</TableHead></TableRow></TableHeader><TableBody>{endpoints.map((ep, i) => (<TableRow key={i} data-testid={`api-row-${i}`}><TableCell><Badge className={methodColor(ep.method)} data-testid={`api-method-${i}`}>{ep.method}</Badge></TableCell><TableCell data-testid={`api-path-${i}`} className="font-mono text-xs">{ep.path}</TableCell><TableCell data-testid={`api-desc-${i}`} className="text-sm">{ep.desc}</TableCell></TableRow>))}</TableBody></Table>
        <div data-testid="swagger-note" className="mt-6 p-4 border rounded-lg bg-emerald-50/50"><h3 className="font-semibold mb-2">Swagger/OpenAPI Spec</h3><p className="text-sm text-muted-foreground mb-2">The full OpenAPI 3.0 specification is available at:</p><code className="text-xs bg-white px-3 py-2 rounded border block">GET /api/docs</code></div>
      </CardContent></Card>
    </div>
  );
}

// ============================================================
// 🧪 AUTOMATION PRACTICE PAGE (ALL 35 ELEMENTS)
// ============================================================
function AutomationPage() {
  const { toast } = useToast();
  const { setView } = useApp();
  const [textInput, setTextInput] = useState('');
  const [textareaVal, setTextareaVal] = useState('');
  const [passwordVal, setPasswordVal] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [numberVal, setNumberVal] = useState(0);
  const [emailVal, setEmailVal] = useState('');
  const [urlVal, setUrlVal] = useState('');
  const [phoneVal, setPhoneVal] = useState('');
  const [searchVal, setSearchVal] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [fileVal, setFileVal] = useState('');
  const [dateVal, setDateVal] = useState('');
  const [timeVal, setTimeVal] = useState('');
  const [colorVal, setColorVal] = useState('#10b981');
  const [checkbox1, setCheckbox1] = useState(false);
  const [checkbox2, setCheckbox2] = useState(false);
  const [checkboxIndeterminate, setCheckboxIndeterminate] = useState<'indeterminate' | boolean>(true);
  const [radioVal, setRadioVal] = useState('');
  const [selectVal, setSelectVal] = useState('');
  const [multiSelectVal, setMultiSelectVal] = useState<string[]>([]);
  const [switchVal, setSwitchVal] = useState(false);
  const [sliderVal, setSliderVal] = useState([50]);
  const [fabOpen, setFabOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('home');
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [wizardStep, setWizardStep] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [toastDismissed, setToastDismissed] = useState(false);
  const [progressVal, setProgressVal] = useState(65);
  const [sortCol, setSortCol] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [copied, setCopied] = useState(false);

  const passwordStrength = passwordVal.length === 0 ? 0 : passwordVal.length < 4 ? 1 : passwordVal.length < 8 ? 2 : passwordVal.length < 12 ? 3 : 4;
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][passwordStrength];
  const strengthColor = ['', 'bg-red-500', 'bg-yellow-500', 'bg-blue-500', 'bg-emerald-500'][passwordStrength];

  const handleSearch = (val: string) => {
    setSearchVal(val);
    if (val.length > 0) {
      const items = ['Savings Account', 'Current Account', 'Fixed Deposit', 'Mutual Fund', 'Credit Card', 'Home Loan', 'Personal Loan', 'Insurance'];
      setSearchSuggestions(items.filter(i => i.toLowerCase().includes(val.toLowerCase())));
    } else { setSearchSuggestions([]); }
  };

  const carouselItems = [
    { title: 'Savings Account', desc: 'Earn up to 7% interest', color: 'from-emerald-500 to-teal-600' },
    { title: 'Credit Card', desc: 'Cashback on every spend', color: 'from-blue-500 to-indigo-600' },
    { title: 'Home Loan', desc: 'Starting at 8.5% APR', color: 'from-purple-500 to-pink-600' },
    { title: 'Mutual Fund', desc: 'Grow your wealth', color: 'from-amber-500 to-orange-600' },
  ];

  const tableData = [
    { id: 1, name: 'Rahul Sharma', accType: 'Savings', balance: 50000, status: 'Active' },
    { id: 2, name: 'Priya Patel', accType: 'Current', balance: 75000, status: 'Active' },
    { id: 3, name: 'Amit Kumar', accType: 'Savings', balance: 30000, status: 'Dormant' },
    { id: 4, name: 'Sneha Reddy', accType: 'Salary', balance: 120000, status: 'Active' },
    { id: 5, name: 'Vikram Singh', accType: 'Savings', balance: 25000, status: 'Active' },
  ];

  const sortedTable = [...tableData].sort((a, b) => {
    if (!sortCol) return 0;
    const aVal = a[sortCol as keyof typeof a];
    const bVal = b[sortCol as keyof typeof b];
    if (typeof aVal === 'number' && typeof bVal === 'number') return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
    return sortDir === 'asc' ? String(aVal).localeCompare(String(bVal)) : String(bVal).localeCompare(String(aVal));
  });

  const handleSort = (col: string) => {
    if (sortCol === col) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('asc'); }
  };

  const showToast = (type: 'success' | 'error' | 'info') => {
    setToastDismissed(false);
    if (type === 'success') toast({ title: '✅ Success!', description: 'Your action was completed successfully.' });
    else if (type === 'error') toast({ title: '❌ Error!', description: 'Something went wrong. Please try again.', variant: 'destructive' });
    else toast({ title: 'ℹ️ Info', description: 'Here is some useful information for you.' });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: 'Copied!', description: `"${text}" copied to clipboard` });
  };

  const ELEMENT_SECTIONS = [
    // ==================== INPUT ELEMENTS ====================
    { category: '📝 Input Elements', elements: (
      <div className="space-y-6">
        {/* 1. Text Input */}
        <div data-testid="el-text-input" className="space-y-2">
          <Label className="text-sm font-semibold">1. Text Input Field</Label>
          <Input data-testid="auto-text-input" placeholder="Enter your full name" maxLength={50} value={textInput} onChange={e => setTextInput(e.target.value)} />
          <p className="text-xs text-muted-foreground">Max length: 50 | Value: {textInput.length}/50</p>
        </div>
        {/* 2. Textarea */}
        <div data-testid="el-textarea" className="space-y-2">
          <Label className="text-sm font-semibold">2. Textarea</Label>
          <Textarea data-testid="auto-textarea" placeholder="Enter your message (max 200 chars)" maxLength={200} value={textareaVal} onChange={e => setTextareaVal(e.target.value)} rows={3} />
          <p className="text-xs text-muted-foreground">{textareaVal.length}/200 characters</p>
        </div>
        {/* 3. Password */}
        <div data-testid="el-password" className="space-y-2">
          <Label className="text-sm font-semibold">3. Password Field</Label>
          <div className="relative">
            <Input data-testid="auto-password" type={showPwd ? 'text' : 'password'} placeholder="Enter password" value={passwordVal} onChange={e => setPasswordVal(e.target.value)} />
            <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3" data-testid="auto-toggle-pwd" onClick={() => setShowPwd(!showPwd)}>{showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
          </div>
          {passwordVal && <div className="space-y-1"><div className="flex gap-1">{[1,2,3,4].map(i => <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= passwordStrength ? strengthColor : 'bg-gray-200'}`} />)}</div><p className="text-xs text-muted-foreground" data-testid="pwd-strength">Strength: {strengthLabel}</p></div>}
        </div>
        {/* 4. Number Input */}
        <div data-testid="el-number" className="space-y-2">
          <Label className="text-sm font-semibold">4. Number Input</Label>
          <div className="flex items-center gap-2">
            <Button data-testid="auto-num-dec" variant="outline" size="sm" onClick={() => setNumberVal(Math.max(0, numberVal - 1))}><Minus className="h-4 w-4" /></Button>
            <Input data-testid="auto-number" type="number" min={0} max={100} value={numberVal} onChange={e => setNumberVal(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} className="text-center w-20" />
            <Button data-testid="auto-num-inc" variant="outline" size="sm" onClick={() => setNumberVal(Math.min(100, numberVal + 1))}><Plus className="h-4 w-4" /></Button>
            <span className="text-xs text-muted-foreground">Range: 0-100, Step: 1</span>
          </div>
        </div>
        {/* 5. Email/URL/Phone */}
        <div data-testid="el-special-inputs" className="space-y-3">
          <Label className="text-sm font-semibold">5. Email / URL / Phone Inputs</Label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div><Label className="text-xs text-muted-foreground">Email</Label><Input data-testid="auto-email" type="email" placeholder="user@example.com" value={emailVal} onChange={e => setEmailVal(e.target.value)} /></div>
            <div><Label className="text-xs text-muted-foreground">URL</Label><Input data-testid="auto-url" type="url" placeholder="https://example.com" value={urlVal} onChange={e => setUrlVal(e.target.value)} /></div>
            <div><Label className="text-xs text-muted-foreground">Phone</Label><Input data-testid="auto-phone" type="tel" placeholder="+91 9876543210" value={phoneVal} onChange={e => setPhoneVal(e.target.value)} /></div>
          </div>
        </div>
        {/* 6. Search Box */}
        <div data-testid="el-search" className="space-y-2">
          <Label className="text-sm font-semibold">6. Search Box (with autocomplete)</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input data-testid="auto-search" placeholder="Search products..." className="pl-9" value={searchVal} onChange={e => handleSearch(e.target.value)} />
          </div>
          {searchSuggestions.length > 0 && (
            <div data-testid="auto-search-suggestions" className="border rounded-lg bg-white shadow-lg max-h-40 overflow-y-auto">
              {searchSuggestions.map((s, i) => (<div key={i} data-testid={`search-suggestion-${i}`} className="px-3 py-2 hover:bg-emerald-50 cursor-pointer text-sm" onClick={() => { setSearchVal(s); setSearchSuggestions([]); }}>{s}</div>))}
            </div>
          )}
        </div>
        {/* 7. File Upload */}
        <div data-testid="el-file-upload" className="space-y-2">
          <Label className="text-sm font-semibold">7. File Upload</Label>
          <div data-testid="auto-file-upload-area" className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-emerald-500 transition-colors" onClick={() => document.getElementById('auto-file-input')?.click()}>
            <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground" data-testid="auto-file-label">{fileVal || 'Click to upload (JPG, PNG, PDF - Max 5MB)'}</p>
            <input data-testid="auto-file-input" id="auto-file-input" type="file" accept=".jpg,.jpeg,.png,.pdf" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) setFileVal(f.name); }} />
          </div>
        </div>
        {/* 8. Date Picker */}
        <div data-testid="el-date" className="space-y-2">
          <Label className="text-sm font-semibold">8. Date Picker</Label>
          <Input data-testid="auto-date" type="date" min="2020-01-01" max="2030-12-31" value={dateVal} onChange={e => setDateVal(e.target.value)} />
        </div>
        {/* 9. Time Picker */}
        <div data-testid="el-time" className="space-y-2">
          <Label className="text-sm font-semibold">9. Time Picker</Label>
          <Input data-testid="auto-time" type="time" value={timeVal} onChange={e => setTimeVal(e.target.value)} />
        </div>
        {/* 10. Color Picker */}
        <div data-testid="el-color" className="space-y-2">
          <Label className="text-sm font-semibold">10. Color Picker</Label>
          <div className="flex items-center gap-3">
            <input data-testid="auto-color" type="color" value={colorVal} onChange={e => setColorVal(e.target.value)} className="h-10 w-10 rounded cursor-pointer border-0" />
            <div className="flex items-center gap-2"><div data-testid="auto-color-preview" className="h-8 w-8 rounded-md border" style={{ backgroundColor: colorVal }} /><span className="text-sm font-mono" data-testid="auto-color-hex">{colorVal}</span><Button variant="ghost" size="sm" data-testid="auto-color-copy" onClick={() => handleCopy(colorVal)}>{copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}</Button></div>
          </div>
        </div>
      </div>
    )},

    // ==================== SELECTION ELEMENTS ====================
    { category: '☑️ Selection Elements', elements: (
      <div className="space-y-6">
        {/* 11. Checkbox */}
        <div data-testid="el-checkbox" className="space-y-3">
          <Label className="text-sm font-semibold">11. Checkbox</Label>
          <div className="space-y-2">
            <div className="flex items-center space-x-2"><Checkbox data-testid="auto-checkbox-1" id="cb1" checked={checkbox1} onCheckedChange={v => setCheckbox1(!!v)} /><Label htmlFor="cb1" className="cursor-pointer">I agree to Terms & Conditions</Label></div>
            <div className="flex items-center space-x-2"><Checkbox data-testid="auto-checkbox-2" id="cb2" checked={checkbox2} onCheckedChange={v => setCheckbox2(!!v)} /><Label htmlFor="cb2" className="cursor-pointer">Subscribe to newsletters</Label></div>
            <div className="flex items-center space-x-2"><Checkbox data-testid="auto-checkbox-ind" id="cb3" checked={checkboxIndeterminate} onCheckedChange={v => setCheckboxIndeterminate(!!v)} /><Label htmlFor="cb3" className="cursor-pointer">Select all (Indeterminate state)</Label></div>
          </div>
          <p className="text-xs text-muted-foreground">States: Checked: {checkbox1 ? '✅' : '❌'} | Unchecked: {checkbox2 ? '✅' : '❌'} | Indeterminate: {checkboxIndeterminate === true ? 'checked' : checkboxIndeterminate === false ? 'unchecked' : 'indeterminate'}</p>
        </div>
        {/* 12. Radio Button */}
        <div data-testid="el-radio" className="space-y-3">
          <Label className="text-sm font-semibold">12. Radio Button</Label>
          <RadioGroup data-testid="auto-radio" value={radioVal} onValueChange={setRadioVal}>
            <div className="flex items-center space-x-2"><RadioGroupItem value="savings" id="r1" data-testid="auto-radio-savings" /><Label htmlFor="r1">Savings Account</Label></div>
            <div className="flex items-center space-x-2"><RadioGroupItem value="current" id="r2" data-testid="auto-radio-current" /><Label htmlFor="r2">Current Account</Label></div>
            <div className="flex items-center space-x-2"><RadioGroupItem value="salary" id="r3" data-testid="auto-radio-salary" /><Label htmlFor="r3">Salary Account</Label></div>
          </RadioGroup>
          <p className="text-xs text-muted-foreground">Selected: {radioVal || 'None'}</p>
        </div>
        {/* 13. Dropdown (Select) */}
        <div data-testid="el-select" className="space-y-2">
          <Label className="text-sm font-semibold">13. Dropdown (Select)</Label>
          <Select value={selectVal} onValueChange={setSelectVal}><SelectTrigger data-testid="auto-select"><SelectValue placeholder="Select an option" /></SelectTrigger><SelectContent><SelectItem value="option1" data-testid="auto-select-opt1">Option 1 - Basic</SelectItem><SelectItem value="option2" data-testid="auto-select-opt2">Option 2 - Premium</SelectItem><SelectItem value="option3" data-testid="auto-select-opt3">Option 3 - Enterprise</SelectItem><SelectItem value="option4" data-testid="auto-select-opt4" disabled>Option 4 - Disabled</SelectItem></SelectContent></Select>
          <p className="text-xs text-muted-foreground">Selected: {selectVal || 'None'}</p>
        </div>
        {/* 14. Toggle Switch */}
        <div data-testid="el-switch" className="space-y-3">
          <Label className="text-sm font-semibold">14. Toggle Switch</Label>
          <div className="flex items-center space-x-3">
            <Switch data-testid="auto-switch" checked={switchVal} onCheckedChange={setSwitchVal} />
            <Label data-testid="auto-switch-label">{switchVal ? 'Enabled' : 'Disabled'}</Label>
          </div>
        </div>
        {/* 15. Multi-select */}
        <div data-testid="el-multiselect" className="space-y-2">
          <Label className="text-sm font-semibold">15. Multi-select (CTRL+Click)</Label>
          <div data-testid="auto-multiselect" className="grid grid-cols-2 gap-2 p-3 border rounded-lg max-h-48 overflow-y-auto">
            {['Mutual Funds', 'Stocks', 'Bonds', 'FD', 'Gold', 'Real Estate', 'PPF', 'NPS'].map(item => (
              <div key={item} className="flex items-center space-x-2">
                <Checkbox data-testid={`auto-multi-${item.toLowerCase().replace(/\s/g, '-')}`} id={`ms-${item}`} checked={multiSelectVal.includes(item)} onCheckedChange={checked => setMultiSelectVal(checked ? [...multiSelectVal, item] : multiSelectVal.filter(v => v !== item))} />
                <Label htmlFor={`ms-${item}`} className="text-sm font-normal cursor-pointer">{item}</Label>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Selected: {multiSelectVal.length > 0 ? multiSelectVal.join(', ') : 'None'}</p>
        </div>
      </div>
    )},

    // ==================== BUTTONS ====================
    { category: '🔘 Buttons', elements: (
      <div className="space-y-6">
        {/* 16. Primary Button */}
        <div data-testid="el-primary-btn" className="space-y-2">
          <Label className="text-sm font-semibold">16. Primary Button</Label>
          <div className="flex gap-2">
            <Button data-testid="auto-primary-btn" className="bg-emerald-600 hover:bg-emerald-700"><Save className="mr-2 h-4 w-4" /> Submit</Button>
            <Button data-testid="auto-primary-disabled" disabled><Save className="mr-2 h-4 w-4" /> Disabled</Button>
          </div>
        </div>
        {/* 17. Secondary Button */}
        <div data-testid="el-secondary-btn" className="space-y-2">
          <Label className="text-sm font-semibold">17. Secondary Button</Label>
          <div className="flex gap-2">
            <Button data-testid="auto-secondary-btn" variant="outline"><ArrowLeft className="mr-2 h-4 w-4" /> Cancel</Button>
            <Button data-testid="auto-secondary-ghost" variant="ghost">Skip</Button>
          </div>
        </div>
        {/* 18. Icon Button */}
        <div data-testid="el-icon-btn" className="space-y-2">
          <Label className="text-sm font-semibold">18. Icon Button (with Tooltip)</Label>
          <div className="flex gap-2">
            <TooltipProvider><Tooltip><TooltipTrigger asChild><Button data-testid="auto-icon-delete" variant="outline" size="icon"><Trash2 className="h-4 w-4 text-red-500" /></Button></TooltipTrigger><TooltipContent>Delete</TooltipContent></Tooltip></TooltipProvider>
            <TooltipProvider><Tooltip><TooltipTrigger asChild><Button data-testid="auto-icon-edit" variant="outline" size="icon"><Edit className="h-4 w-4 text-blue-500" /></Button></TooltipTrigger><TooltipContent>Edit</TooltipContent></Tooltip></TooltipProvider>
            <TooltipProvider><Tooltip><TooltipTrigger asChild><Button data-testid="auto-icon-copy" variant="outline" size="icon"><Copy className="h-4 w-4 text-emerald-500" /></Button></TooltipTrigger><TooltipContent>Copy</TooltipContent></Tooltip></TooltipProvider>
          </div>
        </div>
        {/* 19. Link Button */}
        <div data-testid="el-link-btn" className="space-y-2">
          <Label className="text-sm font-semibold">19. Link Button</Label>
          <div className="flex gap-3">
            <Button data-testid="auto-link-btn" variant="link" className="text-emerald-600"><ExternalLink className="mr-1 h-4 w-4" /> Visit Help Center</Button>
            <Button data-testid="auto-link-btn-2" variant="link">Learn More</Button>
          </div>
        </div>
        {/* 20. Floating Action Button */}
        <div data-testid="el-fab" className="space-y-2">
          <Label className="text-sm font-semibold">20. Floating Action Button</Label>
          <div className="relative h-32 border rounded-lg bg-gray-50">
            <div className="absolute bottom-4 right-4">
              {fabOpen && (<div className="absolute bottom-14 right-0 flex flex-col gap-2 mb-2" data-testid="auto-fab-menu">
                <Button size="sm" variant="outline" data-testid="auto-fab-1" className="whitespace-nowrap">New Transfer</Button>
                <Button size="sm" variant="outline" data-testid="auto-fab-2" className="whitespace-nowrap">New Deposit</Button>
              </div>)}
              <Button data-testid="auto-fab" className="h-12 w-12 rounded-full bg-emerald-600 hover:bg-emerald-700 shadow-lg" size="icon" onClick={() => setFabOpen(!fabOpen)}>{fabOpen ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}</Button>
            </div>
          </div>
        </div>
      </div>
    )},

    // ==================== NAVIGATION ====================
    { category: '🧭 Navigation', elements: (
      <div className="space-y-6">
        {/* 21. Navigation Menu */}
        <div data-testid="el-nav-menu" className="space-y-2">
          <Label className="text-sm font-semibold">21. Navigation Menu</Label>
          <div data-testid="auto-nav-menu" className="flex gap-1 p-2 bg-gray-100 rounded-lg">
            {['home', 'accounts', 'transfers', 'cards', 'loans'].map(item => (
              <Button key={item} data-testid={`auto-nav-${item}`} variant={activeNav === item ? 'default' : 'ghost'} size="sm" className={activeNav === item ? 'bg-emerald-600 hover:bg-emerald-700' : ''} onClick={() => setActiveNav(item)}>{item.charAt(0).toUpperCase() + item.slice(1)}</Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Active: {activeNav}</p>
        </div>
        {/* 22. Breadcrumbs */}
        <div data-testid="el-breadcrumbs" className="space-y-2">
          <Label className="text-sm font-semibold">22. Breadcrumbs</Label>
          <nav data-testid="auto-breadcrumbs" className="flex items-center gap-1 text-sm">
            <span className="text-emerald-600 cursor-pointer hover:underline" data-testid="bc-home">Home</span>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
            <span className="text-emerald-600 cursor-pointer hover:underline" data-testid="bc-accounts">Accounts</span>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground" data-testid="bc-savings">Savings</span>
          </nav>
        </div>
        {/* 23. Pagination */}
        <div data-testid="el-pagination" className="space-y-2">
          <Label className="text-sm font-semibold">23. Pagination</Label>
          <div data-testid="auto-pagination" className="flex items-center gap-1">
            <Button data-testid="auto-page-first" variant="outline" size="sm" disabled><SkipBack className="h-3 w-3" /></Button>
            <Button data-testid="auto-page-prev" variant="outline" size="sm" disabled><ChevronLeft className="h-3 w-3" /></Button>
            {[1,2,3,4,5].map(p => (<Button key={p} data-testid={`auto-page-${p}`} variant={p === 1 ? 'default' : 'outline'} size="sm" className={p === 1 ? 'bg-emerald-600' : 'w-8'}>{p}</Button>))}
            <Button data-testid="auto-page-next" variant="outline" size="sm"><ChevronRight className="h-3 w-3" /></Button>
            <Button data-testid="auto-page-last" variant="outline" size="sm"><SkipForward className="h-3 w-3" /></Button>
          </div>
        </div>
        {/* 24. Tabs */}
        <div data-testid="el-tabs" className="space-y-2">
          <Label className="text-sm font-semibold">24. Tabs</Label>
          <Tabs defaultValue="overview">
            <TabsList data-testid="auto-tabs"><TabsTrigger data-testid="auto-tab-overview" value="overview">Overview</TabsTrigger><TabsTrigger data-testid="auto-tab-details" value="details">Details</TabsTrigger><TabsTrigger data-testid="auto-tab-settings" value="settings">Settings</TabsTrigger></TabsList>
            <TabsContent data-testid="auto-tabcontent-overview" value="overview" className="p-3 border rounded-b-lg"><p className="text-sm">This is the <strong>Overview</strong> tab content. Practice switching between tabs.</p></TabsContent>
            <TabsContent data-testid="auto-tabcontent-details" value="details" className="p-3 border rounded-b-lg"><p className="text-sm">This is the <strong>Details</strong> tab content with more information.</p></TabsContent>
            <TabsContent data-testid="auto-tabcontent-settings" value="settings" className="p-3 border rounded-b-lg"><p className="text-sm">This is the <strong>Settings</strong> tab content with configuration options.</p></TabsContent>
          </Tabs>
        </div>
        {/* 25. Sidebar */}
        <div data-testid="el-sidebar" className="space-y-2">
          <Label className="text-sm font-semibold">25. Sidebar (Collapsible)</Label>
          <div data-testid="auto-sidebar" className="flex h-40 border rounded-lg overflow-hidden">
            <div className="w-48 bg-gray-50 border-r p-3 space-y-1">
              {['Dashboard', 'Accounts', 'Transfers', 'Settings'].map((item, i) => (<div key={i} data-testid={`auto-sidebar-${item.toLowerCase()}`} className={`px-3 py-2 rounded text-sm cursor-pointer ${i === 0 ? 'bg-emerald-100 text-emerald-800 font-medium' : 'hover:bg-gray-100'}`}>{item}</div>))}
            </div>
            <div className="flex-1 p-4"><p className="text-sm text-muted-foreground">Main content area</p></div>
          </div>
        </div>
        {/* 26. Carousel/Slider */}
        <div data-testid="el-carousel" className="space-y-2">
          <Label className="text-sm font-semibold">26. Carousel</Label>
          <div className="relative">
            <div data-testid="auto-carousel" className="overflow-hidden rounded-lg">
              <div className={`h-32 bg-gradient-to-r ${carouselItems[carouselIndex].color} text-white flex flex-col items-center justify-center transition-all`}>
                <h3 className="text-lg font-bold" data-testid="carousel-title">{carouselItems[carouselIndex].title}</h3>
                <p className="text-sm opacity-90" data-testid="carousel-desc">{carouselItems[carouselIndex].desc}</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 mt-3">
              <Button data-testid="auto-carousel-prev" variant="outline" size="sm" onClick={() => setCarouselIndex(carouselIndex > 0 ? carouselIndex - 1 : carouselItems.length - 1)}><ChevronLeft className="h-4 w-4" /></Button>
              {carouselItems.map((_, i) => (<button key={i} data-testid={`auto-carousel-dot-${i}`} className={`h-2 w-2 rounded-full ${i === carouselIndex ? 'bg-emerald-600' : 'bg-gray-300'}`} onClick={() => setCarouselIndex(i)} />))}
              <Button data-testid="auto-carousel-next" variant="outline" size="sm" onClick={() => setCarouselIndex(carouselIndex < carouselItems.length - 1 ? carouselIndex + 1 : 0)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
        {/* 27. Stepper/Wizard */}
        <div data-testid="el-stepper" className="space-y-2">
          <Label className="text-sm font-semibold">27. Stepper / Wizard</Label>
          <div data-testid="auto-stepper" className="flex items-center gap-2 mb-4">
            {[1,2,3,4].map(step => (<React.Fragment key={step}><div data-testid={`auto-step-${step}`} className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${step <= wizardStep ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-500'}`}>{step}</div>{step < 4 && <div className={`h-0.5 flex-1 ${step < wizardStep ? 'bg-emerald-600' : 'bg-gray-200'}`} />}</React.Fragment>))}
          </div>
          <div className="p-3 border rounded-lg bg-gray-50">
            <p className="text-sm" data-testid="auto-step-content">Step {wizardStep} of 4: {['Personal Info', 'Verification', 'Review', 'Confirm'][wizardStep - 1]}</p>
          </div>
          <div className="flex gap-2 mt-3">
            <Button data-testid="auto-step-prev" variant="outline" size="sm" disabled={wizardStep <= 1} onClick={() => setWizardStep(Math.max(1, wizardStep - 1))}><ArrowLeft className="mr-1 h-3 w-3" /> Prev</Button>
            <Button data-testid="auto-step-next" size="sm" className="bg-emerald-600 hover:bg-emerald-700" disabled={wizardStep >= 4} onClick={() => setWizardStep(Math.min(4, wizardStep + 1))}>Next <ArrowRight className="ml-1 h-3 w-3" /></Button>
          </div>
        </div>
      </div>
    )},

    // ==================== OVERLAYS & FEEDBACK ====================
    { category: '💬 Overlays & Feedback', elements: (
      <div className="space-y-6">
        {/* 28. Modal Dialog */}
        <div data-testid="el-modal" className="space-y-2">
          <Label className="text-sm font-semibold">28. Modal Dialog</Label>
          <Dialog open={modalOpen} onOpenChange={setModalOpen}><DialogTrigger asChild><Button data-testid="auto-modal-open" variant="outline">Open Modal</Button></DialogTrigger><DialogContent data-testid="auto-modal"><DialogHeader><DialogTitle>Confirm Transaction</DialogTitle><DialogDescription>Are you sure you want to proceed with this transaction?</DialogDescription></DialogHeader><div className="py-4"><p className="text-sm">This modal can be closed by clicking the X button, pressing Escape, or clicking outside.</p></div><DialogFooter><Button data-testid="auto-modal-cancel" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button><Button data-testid="auto-modal-confirm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setModalOpen(false); toast({ title: 'Confirmed!' }); }}>Confirm</Button></DialogFooter></DialogContent></Dialog>
        </div>
        {/* 29. Tooltip */}
        <div data-testid="el-tooltip" className="space-y-2">
          <Label className="text-sm font-semibold">29. Tooltip</Label>
          <div className="flex gap-3">
            <TooltipProvider><Tooltip><TooltipTrigger asChild><Button data-testid="auto-tooltip" variant="outline" size="sm"><Info className="mr-1 h-4 w-4" /> Hover me</Button></TooltipTrigger><TooltipContent><p data-testid="auto-tooltip-content">This is a tooltip! It appears on hover.</p></TooltipContent></Tooltip></TooltipProvider>
          </div>
        </div>
        {/* 30. Popover */}
        <div data-testid="el-popover" className="space-y-2">
          <Label className="text-sm font-semibold">30. Popover</Label>
          <Popover><PopoverTrigger asChild><Button data-testid="auto-popover-trigger" variant="outline"><Settings className="mr-1 h-4 w-4" /> Click for Popover</Button></PopoverTrigger><PopoverContent data-testid="auto-popover" className="w-64"><div className="space-y-2"><h4 className="font-medium text-sm">Quick Settings</h4><div className="flex items-center justify-between"><Label className="text-xs">Notifications</Label><Switch defaultChecked /></div><div className="flex items-center justify-between"><Label className="text-xs">Dark Mode</Label><Switch /></div></div></PopoverContent></Popover>
        </div>
        {/* 31. Toast/Notification */}
        <div data-testid="el-toast" className="space-y-2">
          <Label className="text-sm font-semibold">31. Toast / Notification</Label>
          <div className="flex gap-2">
            <Button data-testid="auto-toast-success" variant="outline" size="sm" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50" onClick={() => showToast('success')}>Success Toast</Button>
            <Button data-testid="auto-toast-error" variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => showToast('error')}>Error Toast</Button>
            <Button data-testid="auto-toast-info" variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => showToast('info')}>Info Toast</Button>
          </div>
        </div>
        {/* 32. Alert Box */}
        <div data-testid="el-alert" className="space-y-2">
          <Label className="text-sm font-semibold">32. Alert Box</Label>
          <div className="space-y-3">
            <Alert data-testid="auto-alert-success" className="border-emerald-200 bg-emerald-50"><CheckCircle2 className="h-4 w-4 text-emerald-600" /><AlertTitle className="text-emerald-800">Success Alert</AlertTitle><AlertDescription className="text-emerald-700">Your transaction was completed successfully.</AlertDescription></Alert>
            <Alert data-testid="auto-alert-warning"><AlertTriangle className="h-4 w-4" /><AlertTitle>Warning Alert</AlertTitle><AlertDescription>Your session will expire in 5 minutes.</AlertDescription></Alert>
            <Alert data-testid="auto-alert-error" variant="destructive"><XCircle className="h-4 w-4" /><AlertTitle>Error Alert</AlertTitle><AlertDescription>Transaction failed. Insufficient balance.</AlertDescription></Alert>
          </div>
          <Dialog open={alertOpen} onOpenChange={setAlertOpen}><DialogTrigger asChild><Button data-testid="auto-alert-dialog-btn" variant="outline" size="sm">Show Alert Dialog</Button></DialogTrigger><DialogContent data-testid="auto-alert-dialog"><DialogHeader><DialogTitle>Confirm Action</DialogTitle><DialogDescription>This is a confirmation dialog with OK/Cancel buttons.</DialogDescription></DialogHeader><DialogFooter><Button data-testid="auto-alert-cancel" variant="outline" onClick={() => setAlertOpen(false)}>Cancel</Button><Button data-testid="auto-alert-ok" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setAlertOpen(false); toast({ title: 'OK clicked!' }); }}>OK</Button></DialogFooter></DialogContent></Dialog>
        </div>
      </div>
    )},

    // ==================== DATA DISPLAY ====================
    { category: '📊 Data Display', elements: (
      <div className="space-y-6">
        {/* 33. Table/Grid */}
        <div data-testid="el-table" className="space-y-2">
          <Label className="text-sm font-semibold">33. Table / Grid (Sortable)</Label>
          <div className="border rounded-lg overflow-hidden">
            <Table data-testid="auto-table"><TableHeader><TableRow>{[{ col: 'name', label: 'Name' }, { col: 'accType', label: 'Type' }, { col: 'balance', label: 'Balance' }, { col: 'status', label: 'Status' }].map(h => (<TableHead key={h.col} data-testid={`auto-th-${h.col}`} className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort(h.col)}>{h.label} {sortCol === h.col ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</TableHead>))}</TableRow></TableHeader>
              <TableBody>{sortedTable.map(row => (<TableRow key={row.id} data-testid={`auto-row-${row.id}`}><TableCell data-testid={`auto-cell-name-${row.id}`}>{row.name}</TableCell><TableCell data-testid={`auto-cell-type-${row.id}`}>{row.accType}</TableCell><TableCell data-testid={`auto-cell-balance-${row.id}`}>₹{row.balance.toLocaleString('en-IN')}</TableCell><TableCell><Badge data-testid={`auto-cell-status-${row.id}`} variant={row.status === 'Active' ? 'default' : 'secondary'} className={row.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-800'}>{row.status}</Badge></TableCell></TableRow>))}</TableBody>
            </Table>
          </div>
          <p className="text-xs text-muted-foreground">Click column headers to sort</p>
        </div>
        {/* 34. Accordion */}
        <div data-testid="el-accordion" className="space-y-2">
          <Label className="text-sm font-semibold">34. Accordion</Label>
          <Accordion type="multiple" data-testid="auto-accordion">
            <AccordionItem value="item-1"><AccordionTrigger data-testid="auto-acc-1">What is SDET Bank?</AccordionTrigger><AccordionContent data-testid="auto-acc-content-1">SDET Bank is a realistic Indian banking application designed for automation testing with tools like Playwright. It includes 35+ UI elements for comprehensive test practice.</AccordionContent></AccordionItem>
            <AccordionItem value="item-2"><AccordionTrigger data-testid="auto-acc-2">How do I get started?</AccordionTrigger><AccordionContent data-testid="auto-acc-content-2">Register for an account, seed the test data, and start exploring! Use the test credentials: rahul123/password123 or priya456/password456.</AccordionContent></AccordionItem>
            <AccordionItem value="item-3"><AccordionTrigger data-testid="auto-acc-3">What APIs are available?</AccordionTrigger><AccordionContent data-testid="auto-acc-content-3">We have 20+ REST API endpoints covering customer onboarding, authentication, transactions, and self-service. Full Swagger docs are available at /api/docs.</AccordionContent></AccordionItem>
            <AccordionItem value="item-4"><AccordionTrigger data-testid="auto-acc-4">Is this a real bank?</AccordionTrigger><AccordionContent data-testid="auto-acc-content-4">No, SDET Bank is a simulation designed for SDET training and automation practice. No real money is involved.</AccordionContent></AccordionItem>
          </Accordion>
        </div>
        {/* 35. Progress Bar */}
        <div data-testid="el-progress" className="space-y-2">
          <Label className="text-sm font-semibold">35. Progress Bar</Label>
          <div className="space-y-3">
            <Progress data-testid="auto-progress" value={progressVal} className="h-3" />
            <div className="flex items-center gap-3">
              <Button data-testid="auto-progress-dec" variant="outline" size="sm" onClick={() => setProgressVal(Math.max(0, progressVal - 10))}><Minus className="h-3 w-3" /></Button>
              <span className="text-sm font-medium" data-testid="auto-progress-value">{progressVal}%</span>
              <Button data-testid="auto-progress-inc" variant="outline" size="sm" onClick={() => setProgressVal(Math.min(100, progressVal + 10))}><Plus className="h-3 w-3" /></Button>
              <Button data-testid="auto-progress-reset" variant="ghost" size="sm" onClick={() => setProgressVal(0)}>Reset</Button>
            </div>
            <div className="space-y-2">
              <div><span className="text-xs text-muted-foreground">Low:</span><Progress value={25} className="h-2 mt-1" /></div>
              <div><span className="text-xs text-muted-foreground">Medium:</span><Progress value={50} className="h-2 mt-1" /></div>
              <div><span className="text-xs text-muted-foreground">High:</span><Progress value={85} className="h-2 mt-1" /></div>
              <div><span className="text-xs text-muted-foreground">Complete:</span><Progress value={100} className="h-2 mt-1" /></div>
            </div>
          </div>
        </div>
      </div>
    )},
  ];

  return (
    <div data-testid="automation-page" className="max-w-5xl mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-sm font-medium">
          <Code2 className="h-4 w-4" /> 35 UI Elements for Playwright Practice
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-purple-700 via-fuchsia-600 to-pink-600 bg-clip-text text-transparent">
          🧪 SDET Automation Practice Lab
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">Practice locating, interacting with, and asserting on every common UI element. Each element has a <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">data-testid</code> attribute for robust test selectors.</p>
      </div>

      {/* Swagger Section */}
      <Card className="shadow-lg border-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <CardContent className="py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center"><FileText className="h-6 w-6" /></div>
            <div><h3 className="font-bold text-lg">Swagger API Documentation</h3><p className="text-blue-200 text-sm">Full CRUD operations: GET, POST, PATCH, DELETE with interactive tester</p></div>
          </div>
          <div className="flex gap-2">
            <Button data-testid="auto-swagger-open" variant="outline" className="text-white border-white/30 hover:bg-white/10" onClick={() => setView('swagger')}>Open Swagger</Button>
          </div>
        </CardContent>
      </Card>

      {/* Element Categories */}
      <div className="space-y-8">
        {ELEMENT_SECTIONS.map((section, idx) => (
          <Card key={idx} className="shadow-lg border-0 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b py-4">
              <CardTitle className="text-lg" data-testid={`section-${idx}`}>{section.category}</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {section.elements}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Test ID Reference */}
      <Card className="shadow-lg border-0">
        <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
          <CardTitle className="text-white flex items-center gap-2"><Code2 className="h-5 w-5" /> data-testid Reference</CardTitle>
          <CardDescription className="text-emerald-100">Common patterns for test selectors</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {[
              { pattern: 'auto-text-input', desc: 'Text input field' },
              { pattern: 'auto-textarea', desc: 'Textarea element' },
              { pattern: 'auto-password', desc: 'Password field' },
              { pattern: 'auto-number', desc: 'Number input' },
              { pattern: 'auto-email', desc: 'Email input' },
              { pattern: 'auto-search', desc: 'Search box' },
              { pattern: 'auto-file-input', desc: 'File upload' },
              { pattern: 'auto-date', desc: 'Date picker' },
              { pattern: 'auto-time', desc: 'Time picker' },
              { pattern: 'auto-color', desc: 'Color picker' },
              { pattern: 'auto-checkbox-*', desc: 'Checkboxes' },
              { pattern: 'auto-radio', desc: 'Radio group' },
              { pattern: 'auto-select', desc: 'Dropdown select' },
              { pattern: 'auto-switch', desc: 'Toggle switch' },
              { pattern: 'auto-modal', desc: 'Modal dialog' },
              { pattern: 'auto-toast-*', desc: 'Toast triggers' },
              { pattern: 'auto-table', desc: 'Data table' },
              { pattern: 'auto-acc-*', desc: 'Accordion items' },
              { pattern: 'auto-progress', desc: 'Progress bar' },
              { pattern: 'auto-stepper', desc: 'Step wizard' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded bg-gray-50">
                <code className="text-xs font-mono bg-white px-2 py-1 rounded border text-emerald-700">{item.pattern}</code>
                <span className="text-muted-foreground text-xs">{item.desc}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// SWAGGER PAGE - FULL CRUD API DOCS
// ============================================================
interface CrudItemData {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price: number;
  quantity: number;
  status: string;
  tags: string | null;
  createdAt: string;
  updatedAt: string;
}

function SwaggerPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'crud' | 'banking' | 'spec'>('crud');
  const [items, setItems] = useState<CrudItemData[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  // Form state for Create/Edit
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState('');
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formQuantity, setFormQuantity] = useState('');
  const [formStatus, setFormStatus] = useState('active');
  const [formTags, setFormTags] = useState('');

  // Response viewer
  const [lastResponse, setLastResponse] = useState<{ status: number; data: unknown } | null>(null);
  const [lastMethod, setLastMethod] = useState('');
  const [lastUrl, setLastUrl] = useState('');

  // Delete confirmation
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState('');
  const [deleteName, setDeleteName] = useState('');

  // Seed crud data
  const [seeded, setSeeded] = useState(false);

  const fetchItems = async (page = 1) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (searchTerm) params.set('search', searchTerm);
      if (filterStatus && filterStatus !== 'all') params.set('status', filterStatus);
      if (filterCategory) params.set('category', filterCategory);
      const res = await fetch(`/api/crud/items?${params}`);
      const data = await res.json();
      setLastResponse({ status: res.status, data });
      setLastMethod('GET');
      setLastUrl(`/api/crud/items?${params}`);
      if (res.ok) {
        setItems(data.items);
        setPagination(data.pagination);
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to fetch items', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async () => {
    setIsLoading(true);
    try {
      const body: Record<string, unknown> = { name: formName, description: formDesc || undefined, category: formCategory || undefined, price: parseFloat(formPrice) || 0, quantity: parseInt(formQuantity) || 0, status: formStatus };
      if (formTags) body.tags = formTags.split(',').map(t => t.trim()).filter(Boolean);
      const res = await fetch('/api/crud/items', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      setLastResponse({ status: res.status, data });
      setLastMethod('POST');
      setLastUrl('/api/crud/items');
      if (res.ok || res.status === 201) {
        toast({ title: '✅ Created!', description: `Item "${formName}" created` });
        setFormOpen(false);
        resetForm();
        fetchItems(1);
      } else {
        toast({ title: 'Error', description: data.message || 'Failed', variant: 'destructive' });
      }
    } catch { toast({ title: 'Error', description: 'Network error', variant: 'destructive' }); }
    finally { setIsLoading(false); }
  };

  const handleUpdate = async () => {
    if (!editId) return;
    setIsLoading(true);
    try {
      const body: Record<string, unknown> = {};
      if (formName) body.name = formName;
      if (formDesc !== undefined) body.description = formDesc || null;
      if (formCategory) body.category = formCategory || null;
      if (formPrice) body.price = parseFloat(formPrice);
      if (formQuantity) body.quantity = parseInt(formQuantity);
      if (formStatus) body.status = formStatus;
      if (formTags) body.tags = formTags.split(',').map(t => t.trim()).filter(Boolean);
      const res = await fetch(`/api/crud/items?id=${editId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      setLastResponse({ status: res.status, data });
      setLastMethod('PATCH');
      setLastUrl(`/api/crud/items?id=${editId}`);
      if (res.ok) {
        toast({ title: '✅ Updated!', description: `Item updated` });
        setFormOpen(false);
        resetForm();
        fetchItems(pagination.page);
      } else {
        toast({ title: 'Error', description: data.message || 'Failed', variant: 'destructive' });
      }
    } catch { toast({ title: 'Error', description: 'Network error', variant: 'destructive' }); }
    finally { setIsLoading(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/crud/items?id=${deleteId}`, { method: 'DELETE' });
      const data = await res.json();
      setLastResponse({ status: res.status, data });
      setLastMethod('DELETE');
      setLastUrl(`/api/crud/items?id=${deleteId}`);
      if (res.ok) {
        toast({ title: '🗑️ Deleted!', description: `Item deleted` });
        setDeleteDialogOpen(false);
        fetchItems(pagination.page);
      } else {
        toast({ title: 'Error', description: data.message || 'Failed', variant: 'destructive' });
      }
    } catch { toast({ title: 'Error', description: 'Network error', variant: 'destructive' }); }
    finally { setIsLoading(false); }
  };

  const handleSeedCrud = async () => {
    setIsLoading(true);
    try {
      const categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports'];
      const names = ['Wireless Headphones', 'Running Shoes', 'Organic Coffee', 'Python Handbook', 'Yoga Mat', 'Smart Watch', 'Cotton T-Shirt', 'Dark Chocolate', 'JavaScript Guide', 'Cricket Bat', 'USB Cable', 'Winter Jacket', 'Green Tea', 'Data Science Book', 'Football'];
      for (let i = 0; i < names.length; i++) {
        await fetch('/api/crud/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: names[i],
            description: `High quality ${names[i].toLowerCase()} for daily use`,
            category: categories[i % categories.length],
            price: Math.floor(Math.random() * 5000) + 100,
            quantity: Math.floor(Math.random() * 100) + 1,
            status: i % 5 === 0 ? 'inactive' : 'active',
            tags: [categories[i % categories.length].toLowerCase(), 'premium'],
          }),
        });
      }
      setSeeded(true);
      toast({ title: '✅ Seeded!', description: `${names.length} sample items created` });
      fetchItems(1);
    } catch { toast({ title: 'Error', description: 'Failed to seed', variant: 'destructive' }); }
    finally { setIsLoading(false); }
  };

  const resetForm = () => {
    setFormName(''); setFormDesc(''); setFormCategory(''); setFormPrice(''); setFormQuantity(''); setFormStatus('active'); setFormTags(''); setEditId(''); setFormMode('create');
  };

  const openEditForm = (item: CrudItemData) => {
    setFormMode('edit'); setEditId(item.id); setFormName(item.name); setFormDesc(item.description || ''); setFormCategory(item.category || ''); setFormPrice(String(item.price)); setFormQuantity(String(item.quantity)); setFormStatus(item.status); setFormTags(item.tags ? JSON.parse(item.tags).join(', ') : ''); setFormOpen(true);
  };

  const openCreateForm = () => {
    resetForm(); setFormMode('create'); setFormOpen(true);
  };

  const confirmDelete = (item: CrudItemData) => {
    setDeleteId(item.id); setDeleteName(item.name); setDeleteDialogOpen(true);
  };

  useEffect(() => { fetchItems(1); }, []);

  const bankingEndpoints = [
    { method: 'POST', path: '/api/auth/login', desc: 'Login with username & password', body: '{ "username": "rahul123", "password": "password123" }' },
    { method: 'POST', path: '/api/auth/register', desc: 'Register new credentials', body: '{ "customerId": "id", "username": "user", "password": "pass" }' },
    { method: 'POST', path: '/api/customer/dedupe-check', desc: 'Check for duplicate customer', body: '{ "firstName": "Rahul", "lastName": "Sharma", "dob": "1990-01-15" }' },
    { method: 'POST', path: '/api/customer/search', desc: 'Create draft customer', body: '{ "firstName": "Rahul", "lastName": "Sharma", "dob": "1990-01-15" }' },
    { method: 'POST', path: '/api/customer/address', desc: 'Save/update address', body: '{ "customerId": "id", "addressLine": "123 Main St", "city": "Mumbai", "state": "Maharashtra", "pincode": "400001" }' },
    { method: 'POST', path: '/api/customer/email', desc: 'Save email', body: '{ "customerId": "id", "email": "test@test.com" }' },
    { method: 'POST', path: '/api/customer/mobile', desc: 'Save mobile + OTP', body: '{ "customerId": "id", "mobile": "9876543210", "action": "send" }' },
    { method: 'POST', path: '/api/customer/kyc', desc: 'Save KYC details', body: '{ "customerId": "id", "pan": "ABCDE1234F", "aadhaar": "123456789012" }' },
    { method: 'POST', path: '/api/customer/financial', desc: 'Save financial details', body: '{ "customerId": "id", "incomeSource": "Salary", "salaryRange": "₹5-7.5L" }' },
    { method: 'POST', path: '/api/account/create', desc: 'Create bank account', body: '{ "customerId": "id" }' },
    { method: 'GET', path: '/api/account/detail?id=', desc: 'Get account details', body: '' },
    { method: 'GET', path: '/api/customer/detail?id=', desc: 'Get customer details', body: '' },
    { method: 'PATCH', path: '/api/customer/name', desc: 'Update customer name', body: '{ "customerId": "id", "firstName": "New", "lastName": "Name" }' },
    { method: 'PATCH', path: '/api/customer/dob', desc: 'Update DOB', body: '{ "customerId": "id", "dob": "1990-01-15" }' },
    { method: 'PATCH', path: '/api/customer/address', desc: 'Update address', body: '{ "customerId": "id", "addressLine": "New Address" }' },
    { method: 'DELETE', path: '/api/customer/detail?id=', desc: 'Delete customer', body: '' },
    { method: 'POST', path: '/api/transaction/deposit', desc: 'Deposit money', body: '{ "accountId": "id", "amount": 1000 }' },
    { method: 'POST', path: '/api/transaction/withdraw', desc: 'Withdraw money', body: '{ "accountId": "id", "amount": 500 }' },
    { method: 'POST', path: '/api/transaction/transfer', desc: 'Transfer money', body: '{ "fromAccountId": "id", "toAccountNumber": "acc", "amount": 1000 }' },
    { method: 'GET', path: '/api/transactions/list?accountId=&page=1', desc: 'Get transactions (paginated)', body: '' },
    { method: 'POST', path: '/api/seed', desc: 'Seed test data', body: '' },
  ];

  const methodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'POST': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'PATCH': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'DELETE': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const methodBgColor = (method: string) => {
    switch (method) {
      case 'GET': return 'border-l-emerald-500';
      case 'POST': return 'border-l-blue-500';
      case 'PATCH': return 'border-l-amber-500';
      case 'DELETE': return 'border-l-red-500';
      default: return 'border-l-gray-500';
    }
  };

  return (
    <div data-testid="swagger-page" className="max-w-6xl mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-sm font-medium">
          <FileText className="h-4 w-4" /> Full CRUD API + Swagger Documentation
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
          📡 SDET Bank Swagger API
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Interactive API documentation with <strong>GET, POST, PATCH, DELETE</strong> operations. Test all endpoints directly from here for your automation practice.
        </p>
      </div>

      {/* Tab Navigation */}
      <div data-testid="swagger-tabs" className="flex gap-2 border-b pb-2">
        {[
          { key: 'crud' as const, label: '🛠️ CRUD Operations', icon: Code2 },
          { key: 'banking' as const, label: '🏦 Banking APIs', icon: Landmark },
          { key: 'spec' as const, label: '📋 OpenAPI Spec', icon: FileText },
        ].map(tab => (
          <Button key={tab.key} data-testid={`swagger-tab-${tab.key}`} variant={activeTab === tab.key ? 'default' : 'ghost'} size="sm" className={activeTab === tab.key ? 'bg-blue-600 hover:bg-blue-700' : ''} onClick={() => setActiveTab(tab.key)}>
            <tab.icon className="mr-1.5 h-4 w-4" /> {tab.label}
          </Button>
        ))}
      </div>

      {/* ===== CRUD OPERATIONS TAB ===== */}
      {activeTab === 'crud' && (
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <Button data-testid="swagger-crud-create-btn" className="bg-blue-600 hover:bg-blue-700" onClick={openCreateForm}>
              <Plus className="mr-1.5 h-4 w-4" /> Create Item (POST)
            </Button>
            <Button data-testid="swagger-crud-seed-btn" variant="outline" onClick={handleSeedCrud} disabled={isLoading || seeded}>
              <RefreshCw className={`mr-1.5 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} /> Seed Sample Data
            </Button>
            <div className="flex-1" />
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input data-testid="swagger-search" placeholder="Search items..." className="pl-8 w-48" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchItems(1)} />
              </div>
              <Select value={filterStatus} onValueChange={v => { setFilterStatus(v); setTimeout(() => fetchItems(1), 100); }}>
                <SelectTrigger data-testid="swagger-filter-status" className="w-32"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
              <Button data-testid="swagger-refresh-btn" variant="outline" size="icon" onClick={() => fetchItems(pagination.page)}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* CRUD Methods Legend */}
          <div data-testid="swagger-crud-legend" className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { method: 'GET', desc: 'Retrieve items', color: 'from-emerald-500 to-green-600', path: '/api/crud/items' },
              { method: 'POST', desc: 'Create new item', color: 'from-blue-500 to-indigo-600', path: '/api/crud/items' },
              { method: 'PATCH', desc: 'Update existing item', color: 'from-amber-500 to-orange-600', path: '/api/crud/items?id=' },
              { method: 'DELETE', desc: 'Delete an item', color: 'from-red-500 to-rose-600', path: '/api/crud/items?id=' },
            ].map(m => (
              <div key={m.method} data-testid={`swagger-method-${m.method.toLowerCase()}`} className="p-3 rounded-xl border bg-gradient-to-br from-white to-gray-50 shadow-sm">
                <Badge className={`${methodColor(m.method)} text-xs font-bold mb-1`}>{m.method}</Badge>
                <p className="text-sm font-medium mt-1">{m.desc}</p>
                <code className="text-xs text-muted-foreground">{m.path}</code>
              </div>
            ))}
          </div>

          {/* Items Table */}
          <Card className="shadow-lg border-0 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4">
              <CardTitle className="text-white flex items-center gap-2" data-testid="swagger-items-title">
                <Code2 className="h-5 w-5" /> CRUD Items
                <Badge className="bg-white/20 text-white ml-2" data-testid="swagger-items-count">{pagination.total} items</Badge>
              </CardTitle>
              <CardDescription className="text-blue-100">GET /api/crud/items — Full list with pagination, search, and filtering</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading && !items.length ? (
                <LoadingSpinner text="Loading items..." />
              ) : items.length === 0 ? (
                <div data-testid="swagger-no-items" className="text-center py-12 text-muted-foreground">
                  <Code2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p className="text-lg font-medium">No items yet</p>
                  <p className="text-sm">Click &quot;Seed Sample Data&quot; or &quot;Create Item&quot; to get started</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table data-testid="swagger-items-table">
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="w-12">#</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-32">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item, idx) => (
                        <TableRow key={item.id} data-testid={`swagger-item-row-${item.id}`}>
                          <TableCell className="text-muted-foreground text-xs">{(pagination.page - 1) * pagination.limit + idx + 1}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm" data-testid={`swagger-item-name-${item.id}`}>{item.name}</p>
                              {item.description && <p className="text-xs text-muted-foreground truncate max-w-48">{item.description}</p>}
                            </div>
                          </TableCell>
                          <TableCell><Badge variant="outline" className="text-xs" data-testid={`swagger-item-cat-${item.id}`}>{item.category || '—'}</Badge></TableCell>
                          <TableCell className="font-mono text-sm" data-testid={`swagger-item-price-${item.id}`}>₹{item.price.toLocaleString('en-IN')}</TableCell>
                          <TableCell className="text-sm" data-testid={`swagger-item-qty-${item.id}`}>{item.quantity}</TableCell>
                          <TableCell><Badge data-testid={`swagger-item-status-${item.id}`} className={item.status === 'active' ? 'bg-emerald-100 text-emerald-800' : item.status === 'inactive' ? 'bg-gray-100 text-gray-800' : 'bg-amber-100 text-amber-800'}>{item.status}</Badge></TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <TooltipProvider><Tooltip><TooltipTrigger asChild><Button data-testid={`swagger-item-edit-${item.id}`} variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditForm(item)}><Edit className="h-3.5 w-3.5 text-blue-600" /></Button></TooltipTrigger><TooltipContent>Edit (PATCH)</TooltipContent></Tooltip></TooltipProvider>
                              <TooltipProvider><Tooltip><TooltipTrigger asChild><Button data-testid={`swagger-item-delete-${item.id}`} variant="ghost" size="icon" className="h-8 w-8" onClick={() => confirmDelete(item)}><Trash2 className="h-3.5 w-3.5 text-red-600" /></Button></TooltipTrigger><TooltipContent>Delete (DELETE)</TooltipContent></Tooltip></TooltipProvider>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div data-testid="swagger-pagination" className="flex items-center justify-between p-4 border-t bg-gray-50">
                  <p className="text-sm text-muted-foreground">Page {pagination.page} of {pagination.totalPages}</p>
                  <div className="flex gap-1">
                    <Button data-testid="swagger-page-prev" variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => fetchItems(pagination.page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
                    {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
                      const p = i + 1;
                      return <Button key={p} data-testid={`swagger-page-${p}`} variant={p === pagination.page ? 'default' : 'outline'} size="sm" className={p === pagination.page ? 'bg-blue-600 w-8' : 'w-8'} onClick={() => fetchItems(p)}>{p}</Button>;
                    })}
                    <Button data-testid="swagger-page-next" variant="outline" size="sm" disabled={pagination.page >= pagination.totalPages} onClick={() => fetchItems(pagination.page + 1)}><ChevronRight className="h-4 w-4" /></Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Last Response Viewer */}
          {lastResponse && (
            <Card data-testid="swagger-response-card" className="shadow-lg border-0 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-3">
                <CardTitle className="text-white text-sm flex items-center gap-2">
                  <Code2 className="h-4 w-4" /> API Response
                  <Badge className={`${lastResponse.status < 300 ? 'bg-emerald-500' : lastResponse.status < 400 ? 'bg-amber-500' : 'bg-red-500'} text-white ml-2`} data-testid="swagger-response-status">{lastResponse.status}</Badge>
                  <Badge className="bg-white/20 text-white" data-testid="swagger-response-method">{lastMethod}</Badge>
                </CardTitle>
                <code className="text-xs text-gray-300" data-testid="swagger-response-url">{lastUrl}</code>
              </CardHeader>
              <CardContent className="p-0">
                <pre data-testid="swagger-response-body" className="p-4 text-xs bg-gray-50 overflow-x-auto max-h-64 overflow-y-auto font-mono leading-relaxed">{JSON.stringify(lastResponse.data, null, 2)}</pre>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* ===== BANKING APIs TAB ===== */}
      {activeTab === 'banking' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {['GET', 'POST', 'PATCH', 'DELETE'].map(method => {
              const count = bankingEndpoints.filter(e => e.method === method).length;
              return (
                <div key={method} data-testid={`swagger-banking-count-${method.toLowerCase()}`} className="p-3 rounded-xl border bg-gradient-to-br from-white to-gray-50 shadow-sm text-center">
                  <Badge className={`${methodColor(method)} text-sm font-bold`}>{method}</Badge>
                  <p className="text-2xl font-bold mt-1">{count}</p>
                  <p className="text-xs text-muted-foreground">endpoint{count !== 1 ? 's' : ''}</p>
                </div>
              );
            })}
          </div>
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-4">
              <CardTitle className="text-white flex items-center gap-2"><Landmark className="h-5 w-5" /> Banking API Endpoints</CardTitle>
              <CardDescription className="text-emerald-100">All REST API endpoints for banking operations</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table data-testid="swagger-banking-table">
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-20">Method</TableHead>
                    <TableHead>Endpoint</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="w-48">Request Body</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bankingEndpoints.map((ep, i) => (
                    <TableRow key={i} data-testid={`swagger-banking-row-${i}`} className={methodBgColor(ep.method)}>
                      <TableCell><Badge className={`${methodColor(ep.method)} text-xs font-bold`} data-testid={`swagger-banking-method-${i}`}>{ep.method}</Badge></TableCell>
                      <TableCell><code className="text-xs font-mono" data-testid={`swagger-banking-path-${i}`}>{ep.path}</code></TableCell>
                      <TableCell className="text-sm" data-testid={`swagger-banking-desc-${i}`}>{ep.desc}</TableCell>
                      <TableCell>{ep.body ? <code className="text-xs bg-gray-100 px-2 py-1 rounded block max-h-16 overflow-y-auto" data-testid={`swagger-banking-body-${i}`}>{ep.body}</code> : <span className="text-xs text-muted-foreground">No body</span>}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ===== OPENAPI SPEC TAB ===== */}
      {activeTab === 'spec' && (
        <div className="space-y-4">
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4">
              <CardTitle className="text-white flex items-center gap-2"><FileText className="h-5 w-5" /> OpenAPI 3.0 Specification</CardTitle>
              <CardDescription className="text-purple-100">Full Swagger/OpenAPI spec for SDET Bank</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="flex gap-3">
                <Button data-testid="swagger-spec-fetch" variant="outline" onClick={async () => {
                  try {
                    const res = await fetch('/api/docs');
                    const data = await res.json();
                    setLastResponse({ status: res.status, data });
                    setLastMethod('GET');
                    setLastUrl('/api/docs');
                    toast({ title: 'Spec loaded!', description: 'OpenAPI spec fetched successfully' });
                  } catch { toast({ title: 'Error', description: 'Failed to fetch spec', variant: 'destructive' }); }
                }}>
                  <Download className="mr-1.5 h-4 w-4" /> Fetch OpenAPI Spec
                </Button>
                <Button data-testid="swagger-spec-open" variant="outline" onClick={() => window.open('/api/docs', '_blank')}>
                  <ExternalLink className="mr-1.5 h-4 w-4" /> Open in New Tab
                </Button>
              </div>
              {lastResponse && lastUrl === '/api/docs' && (
                <div data-testid="swagger-spec-viewer" className="border rounded-lg overflow-hidden">
                  <div className="bg-gray-800 text-white px-4 py-2 flex items-center gap-2">
                    <Badge className="bg-emerald-500 text-white text-xs">{lastResponse.status}</Badge>
                    <code className="text-xs">GET /api/docs</code>
                    <Badge className="bg-white/20 text-white text-xs ml-auto">{(JSON.stringify(lastResponse.data).length / 1024).toFixed(1)} KB</Badge>
                  </div>
                  <pre className="p-4 text-xs bg-gray-50 overflow-x-auto max-h-96 overflow-y-auto font-mono leading-relaxed">{JSON.stringify(lastResponse.data, null, 2)}</pre>
                </div>
              )}
              <Alert data-testid="swagger-spec-info" className="border-purple-200 bg-purple-50/50">
                <Info className="h-4 w-4 text-purple-600" />
                <AlertTitle className="text-purple-800">Using the OpenAPI Spec</AlertTitle>
                <AlertDescription className="text-purple-700 text-sm">
                  This spec can be imported into Postman, Insomnia, or any OpenAPI-compatible tool. The spec includes all CRUD operations with full schema definitions, request/response examples, and error models.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent data-testid="swagger-crud-form" className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle data-testid="swagger-form-title" className="flex items-center gap-2">
              {formMode === 'create' ? <Plus className="h-5 w-5 text-blue-600" /> : <Edit className="h-5 w-5 text-amber-600" />}
              {formMode === 'create' ? 'Create Item (POST)' : 'Edit Item (PATCH)'}
            </DialogTitle>
            <DialogDescription>
              {formMode === 'create'
                ? 'POST /api/crud/items — Create a new item'
                : `PATCH /api/crud/items?id=${editId} — Update item`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label data-testid="swagger-form-label-name" className="text-sm font-medium">Name *</Label>
              <Input data-testid="swagger-form-name" placeholder="Item name" value={formName} onChange={e => setFormName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label data-testid="swagger-form-label-desc" className="text-sm font-medium">Description</Label>
              <Textarea data-testid="swagger-form-desc" placeholder="Item description" value={formDesc} onChange={e => setFormDesc(e.target.value)} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label data-testid="swagger-form-label-category" className="text-sm font-medium">Category</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger data-testid="swagger-form-category"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Electronics">Electronics</SelectItem>
                    <SelectItem value="Clothing">Clothing</SelectItem>
                    <SelectItem value="Food">Food</SelectItem>
                    <SelectItem value="Books">Books</SelectItem>
                    <SelectItem value="Sports">Sports</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label data-testid="swagger-form-label-status" className="text-sm font-medium">Status</Label>
                <Select value={formStatus} onValueChange={setFormStatus}>
                  <SelectTrigger data-testid="swagger-form-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label data-testid="swagger-form-label-price" className="text-sm font-medium">Price (₹)</Label>
                <Input data-testid="swagger-form-price" type="number" min="0" placeholder="0" value={formPrice} onChange={e => setFormPrice(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label data-testid="swagger-form-label-qty" className="text-sm font-medium">Quantity</Label>
                <Input data-testid="swagger-form-qty" type="number" min="0" placeholder="0" value={formQuantity} onChange={e => setFormQuantity(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label data-testid="swagger-form-label-tags" className="text-sm font-medium">Tags (comma separated)</Label>
              <Input data-testid="swagger-form-tags" placeholder="premium, featured, sale" value={formTags} onChange={e => setFormTags(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button data-testid="swagger-form-cancel" variant="outline" onClick={() => { setFormOpen(false); resetForm(); }}>Cancel</Button>
            <Button data-testid="swagger-form-submit" className={formMode === 'create' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-amber-600 hover:bg-amber-700'} onClick={formMode === 'create' ? handleCreate : handleUpdate} disabled={isLoading || !formName}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : formMode === 'create' ? <Plus className="mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
              {formMode === 'create' ? 'Create (POST)' : 'Update (PATCH)'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent data-testid="swagger-delete-dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" /> Confirm Delete (DELETE)
            </DialogTitle>
            <DialogDescription>
              DELETE /api/crud/items?id={deleteId}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm">Are you sure you want to delete <strong>&quot;{deleteName}&quot;</strong>? This action cannot be undone.</p>
          <DialogFooter>
            <Button data-testid="swagger-delete-cancel" variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button data-testid="swagger-delete-confirm" variant="destructive" onClick={handleDelete} disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />} Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
function AppContent() {
  const { currentView } = useApp();
  const renderView = () => {
    switch (currentView) {
      case 'landing': return <LandingPage />;
      case 'login': return <LoginPage />;
      case 'onboarding': return <OnboardingFlow />;
      case 'dashboard': return <DashboardPage />;
      case 'deposit': return <DepositPage />;
      case 'withdraw': return <WithdrawPage />;
      case 'transfer': return <TransferPage />;
      case 'profile': return <ProfilePage />;
      case 'api-docs': return <ApiDocsPage />;
      case 'automation': return <AutomationPage />;
      case 'swagger': return <SwaggerPage />;
      default: return <LandingPage />;
    }
  };
  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      <Navbar />
      <main className="flex-1 container mx-auto px-4">{renderView()}</main>
      <Footer />
    </div>
  );
}

export default function Home() {
  return <AppProvider><AppContent /></AppProvider>;
}
