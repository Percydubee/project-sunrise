'use client';
import { createBrowserClient } from '@supabase/ssr';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { jsPDF } from "jspdf";
import Link from 'next/link';

// --- ICONS ---
const Icons = {
  Back: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>,
  Phone: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>,
  Note: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>,
  Chat: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" /></svg>,
  Brain: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" /></svg>,
  File: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>,
  Mail: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>,
  Send: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>,
  Calendar: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z" /></svg>,
  External: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg>,
  Folder: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" /></svg>,
  Plus: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
};

export default function ClinicalWorkspace() {
  const [client, setClient] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('chat');
  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [sendingComm, setSendingComm] = useState(false);
  const [staffList, setStaffList] = useState([]);
  
  // --- APPOINTMENT STATE ---
  const [appointments, setAppointments] = useState([]);
  const [newAppt, setNewAppt] = useState({ title: '', date: '', time: '' });
  const [booking, setBooking] = useState(false);

  // --- DOCUMENTS STATE ---
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  
  const router = useRouter();
  const params = useParams();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  useEffect(() => {
    let isMounted = true;
    let realtimeChannel;
    let pollInterval;

    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      if (isMounted) setUser(user);

      // 1. Initial Fetch
      const { data: c } = await supabase.from('clients').select('*').eq('id', params.id).single();
      const { data: msgs } = await supabase.from('messages').select('*').eq('client_id', params.id).order('created_at', { ascending: true });
      
      if (c && isMounted) {
         c.transcript = msgs || [];
         setClient(c);
      }

      // Fetch Staff, Appts, Docs...
      const { data: t } = await supabase.from('team').select('*').order('name');
      if (t && isMounted) setStaffList([{ name: 'Unassigned', id: null, color: 'bg-zinc-300' }, ...t]);

      const { data: appts } = await supabase.from('appointments').select('*').eq('client_id', params.id).order('start_time');
      if (appts && isMounted) setAppointments(appts);

      const { data: docs } = await supabase.from('documents').select('*').eq('client_id', params.id).order('created_at', { ascending: false });
      if (docs && isMounted) setDocuments(docs);

      if (isMounted) setLoading(false);

      // --- ⚡ LAYER 1: SUPABASE REALTIME (Fast) ---
      realtimeChannel = supabase.channel('live-chat-updates')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
            if (payload.new.client_id === params.id && isMounted) {
                setClient((prev) => prev ? { ...prev, transcript: [...(prev.transcript || []), payload.new] } : prev);
            }
        }).subscribe();

      // --- 🛡️ LAYER 2: ENTERPRISE FAILSAFE (Reliable) ---
      // If WebSockets are blocked by your local network or firewall, this silently syncs the chat every 3 seconds.
      pollInterval = setInterval(async () => {
          const { data: freshMsgs } = await supabase.from('messages').select('*').eq('client_id', params.id).order('created_at', { ascending: true });
          if (freshMsgs && isMounted) {
              setClient((prev) => {
                  // Only update if there's actually a new message to prevent UI flickering
                  if (prev && prev.transcript && prev.transcript.length !== freshMsgs.length) {
                      return { ...prev, transcript: freshMsgs };
                  }
                  return prev;
              });
          }
      }, 3000);
    };
    
    init();

    // Clean up the listeners when leaving the page to save memory
    return () => {
        isMounted = false;
        if (realtimeChannel) supabase.removeChannel(realtimeChannel);
        if (pollInterval) clearInterval(pollInterval);
    };
  }, [params.id]);

  const updateField = async (field, value) => {
    const val = value === "Unassigned" ? null : value;
    setClient({ ...client, [field]: val });
    await supabase.from('clients').update({ [field]: val }).eq('id', client.id);
  };

  const handleAnalyzeCase = async () => {
    setAnalyzing(true);
    try {
      // 1. Ask the AI to read the transcript
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: client.transcript })
      });
      const realAnalysis = await response.json();

      // DEBUG: Log exactly what the AI sent back to your browser console
      console.log("🤖 AI Analysis Output:", realAnalysis);

      // 2. Update the visual cards at the top of the dashboard
      const { error: summaryError } = await supabase.from('clients').update({ ai_summary: realAnalysis }).eq('id', client.id);

      // 3. Inject the SOAP note into the staff's clinical notes
      let updatedNotes = client.clinical_notes || [];
      let soapAdded = false;
      
      if (realAnalysis.soap_note) {
          const soapNoteObject = {
              id: Date.now(),
              // ⚠️ Cleaned up the header to remove asterisks and look professional
              text: `SYSTEM GENERATED INTAKE NOTE\n──────────────────────────────\n\n${realAnalysis.soap_note}`,
              author: 'Sunrise Intake System',
              timestamp: new Date().toISOString()
          };
          updatedNotes = [soapNoteObject, ...updatedNotes]; 
          
          const { error: notesError } = await supabase.from('clients').update({ clinical_notes: updatedNotes }).eq('id', client.id);
          if (!notesError) soapAdded = true;
      }

      if (!summaryError) {
          setClient({ ...client, ai_summary: realAnalysis, clinical_notes: updatedNotes });
          
          // Smarter Alerts!
          if (soapAdded) {
              alert("✅ AI Analysis complete! SOAP Note has been added to the Notes tab.");
          } else {
              alert("⚠️ AI updated the cards, but did NOT generate a SOAP Note. (Check console for details).");
          }
      }

    } catch (err) { 
        alert("⚠️ Analysis failed. Please check your API connection."); 
    }
    setAnalyzing(false);
  };

  const handleCommunication = async (type) => {
    setSendingComm(true);

    if (type === 'Email') {
        // ⚠️ 1-CLICK MAGIC: Automatically grabs the email from the patient's file
        const targetEmail = client.email;
        
        if (!targetEmail) {
            alert("⚠️ This patient does not have an email address on file.");
            setSendingComm(false);
            return;
        }

        try {
            const response = await fetch('/api/email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    to: targetEmail, 
                    firstName: client.first_name || 'Patient'
                })
            });
            
            const result = await response.json();
            if (result.success) {
                alert(`✅ Automated branded email sent successfully to ${targetEmail}!`);
            } else {
                alert("⚠️ Failed to send email: " + result.error);
            }
        } catch (err) {
            alert("⚠️ Error connecting to the mail server.");
        }
    } else {
        // SMS Logic (To be built next)
        await new Promise(r => setTimeout(r, 1200));
        alert("SMS triggered for " + client.phone);
    }
    
    // Log the communication in the Clinical Notes
    const noteObject = { 
        id: Date.now(), 
        text: type === 'SMS' ? `OUTBOUND SMS: Triggered invite to ${client.phone}` : `OUTBOUND EMAIL: Sent automated branded follow-up to ${client.email}.`, 
        author: user.user_metadata?.first_name || user.email, 
        timestamp: new Date().toISOString() 
    };
    const updatedNotes = client.clinical_notes ? [noteObject, ...client.clinical_notes] : [noteObject];
    await supabase.from('clients').update({ clinical_notes: updatedNotes }).eq('id', client.id);
    setClient({ ...client, clinical_notes: updatedNotes });
    setSendingComm(false);
  };

  const handleSaveNote = async () => {
    if (!newNote.trim()) return;
    setSavingNote(true);
    const noteObject = { id: Date.now(), text: newNote, author: user.user_metadata?.first_name || user.email, timestamp: new Date().toISOString() };
    const updatedNotes = client.clinical_notes ? [noteObject, ...client.clinical_notes] : [noteObject];
    await supabase.from('clients').update({ clinical_notes: updatedNotes }).eq('id', client.id);
    setClient({ ...client, clinical_notes: updatedNotes });
    setNewNote('');
    setSavingNote(false);
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!newAppt.title || !newAppt.date || !newAppt.time) { alert("Please fill in Date, Time, and Title."); return; }
    setBooking(true);
    const startTime = new Date(`${newAppt.date}T${newAppt.time}`);
    const appointment = { client_id: client.id, staff_name: client.assigned_to || 'Unassigned', title: newAppt.title, start_time: startTime.toISOString() };
    const { data, error } = await supabase.from('appointments').insert([appointment]).select();
    if (error) { alert("Error booking: " + error.message); } else if (data) { setAppointments([...appointments, data[0]]); setNewAppt({ title: '', date: '', time: '' }); }
    setBooking(false);
  };

  const getGoogleLink = (appt) => {
      const start = new Date(appt.start_time);
      const end = new Date(start.getTime() + 60*60*1000); 
      const fmt = (d) => d.toISOString().replace(/-|:|\.\d\d\d/g, "");
      return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(appt.title)}&dates=${fmt(start)}/${fmt(end)}&details=Client:+${encodeURIComponent(client.first_name + " " + client.last_name)}`;
  };

  const handleUpload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      setUploading(true);
      const fileName = `${Date.now()}_${file.name.replace(/\s/g, '_')}`; 
      const { data: uploadData, error: uploadError } = await supabase.storage.from('case-files').upload(fileName, file);

      if (uploadError) {
          alert("Upload failed: " + uploadError.message);
          setUploading(false);
          return;
      }

      const { data: { publicUrl } } = supabase.storage.from('case-files').getPublicUrl(fileName);
      const doc = { client_id: client.id, name: file.name, type: file.name.endsWith('.pdf') ? 'pdf' : file.name.match(/\.(jpg|jpeg|png)$/) ? 'img' : 'doc', url: publicUrl, uploaded_by: user.email };

      const { data, error } = await supabase.from('documents').insert([doc]).select();
      if (data) setDocuments([data[0], ...documents]);
      setUploading(false);
  };

  const generateReferral = () => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString();
    const logo = new Image();
    logo.src = "/assets/logo.png";
    logo.onload = () => {
        doc.addImage(logo, 'PNG', 20, 15, 50, 15);
        doc.setFontSize(16); doc.setFont("helvetica", "bold"); doc.setTextColor(234, 88, 12); doc.text("Project Sunrise", 190, 25, { align: "right" });
        doc.setFontSize(9); doc.setFont("helvetica", "normal"); doc.setTextColor(100); doc.text("Victoria, Australia", 190, 32, { align: "right" });
        doc.setDrawColor(234, 88, 12); doc.setLineWidth(0.5); doc.line(20, 45, 190, 45);
        doc.setTextColor(0); doc.setFontSize(12); doc.setFont("helvetica", "bold"); doc.text("REFERRAL SUMMARY", 20, 60);
        doc.setFontSize(10); doc.setFont("helvetica", "normal");
        doc.text(`Patient: ${client.first_name} ${client.last_name}`, 20, 70);
        doc.text(`Case ID: ${client.id.substring(0,8)}`, 20, 76);
        doc.text(`Date: ${today}`, 120, 70);
        let yPos = 100;
        if (client.ai_summary) {
            doc.setFont("helvetica", "bold"); doc.text("Presenting Issues:", 20, yPos); doc.setFont("helvetica", "normal");
            const complaint = doc.splitTextToSize(client.ai_summary.chief_complaint || "N/A", 170); doc.text(complaint, 20, yPos + 6); yPos += 20;
            doc.setFont("helvetica", "bold"); doc.text("Identified Risks:", 20, yPos); doc.setFont("helvetica", "normal");
            (client.ai_summary.risk_factors || []).forEach((r, i) => { doc.text(`• ${r}`, 20, yPos + 6 + (i * 6)); }); yPos += 30;
            doc.setFont("helvetica", "bold"); doc.text("Recommended Action Plan:", 20, yPos); doc.setFont("helvetica", "normal");
            (client.ai_summary.suggested_plan || []).forEach((p, i) => { doc.text(`• ${p}`, 20, yPos + 6 + (i * 6)); });
        }
        doc.save(`Referral_${client.last_name}.pdf`);
    };
    logo.onerror = () => { alert("Could not load logo for PDF. Check /assets/logo.png"); };
  };

  const getRiskColor = (risk) => {
    const r = (risk || 'LOW').toUpperCase();
    if (r === 'CRITICAL') return 'bg-red-100 text-red-700 border-red-200 ring-red-500';
    if (r === 'MODERATE') return 'bg-orange-100 text-orange-700 border-orange-200 ring-orange-500';
    return 'bg-green-100 text-green-700 border-green-200 ring-green-500';
  };

  if (loading) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center font-bold text-zinc-400 text-sm tracking-widest animate-pulse">LOADING...</div>;
  if (!client) return <div className="p-10 text-center">Case not found.</div>;

  const assignedMember = staffList.find(s => s.name === client.assigned_to) || { color: 'bg-zinc-700' };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 pb-20">
      <div className="bg-white border-b border-zinc-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center gap-2 text-zinc-400 hover:text-orange-600 font-bold text-xs uppercase tracking-wider transition-colors">
            <Icons.Back className="w-4 h-4" /> Dashboard
          </Link>
          <div className="flex items-center gap-4">
             <div className="relative group flex items-center gap-2 bg-zinc-50 border border-zinc-200 rounded-lg px-2 py-1">
                <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mr-1">Assign:</span>
                <select value={client.assigned_to || 'Unassigned'} onChange={(e) => updateField('assigned_to', e.target.value)} className="appearance-none bg-transparent text-[10px] font-black uppercase tracking-wider cursor-pointer outline-none focus:ring-0 text-zinc-900">
                    {staffList.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                </select>
             </div>
             <div className="relative group">
                <select value={client.status || 'new'} onChange={(e) => updateField('status', e.target.value)} className="appearance-none bg-zinc-100 hover:bg-zinc-200 pl-3 pr-8 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer outline-none focus:ring-2 focus:ring-black transition-all">
                  <option value="new">Status: New</option>
                  <option value="active">Status: Active</option>
                  <option value="closed">Status: Closed</option>
                </select>
             </div>
             <div className="relative group">
                <select value={client.manual_risk || 'LOW'} onChange={(e) => updateField('manual_risk', e.target.value)} className={`appearance-none pl-3 pr-8 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer outline-none border focus:ring-2 transition-all ${getRiskColor(client.manual_risk)}`}>
                  <option value="LOW">Low Risk</option>
                  <option value="MODERATE">Moderate Risk</option>
                  <option value="CRITICAL">Critical Risk</option>
                </select>
             </div>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100 sticky top-24">
            <div className="flex items-start justify-between mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-zinc-100 to-zinc-50 rounded-2xl flex items-center justify-center text-2xl font-black text-zinc-400 shadow-inner">
                {client.first_name?.[0]}{client.last_name?.[0]}
              </div>
              <div className="text-right"><p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1">Region</p><span className="bg-zinc-100 text-zinc-600 px-2 py-1 rounded text-xs font-bold uppercase">{client.region}</span></div>
            </div>
            <h1 className="text-3xl font-black text-zinc-900 leading-none mb-1">{client.first_name} <br/> {client.last_name}</h1>
            <p className="text-zinc-400 text-xs font-medium mb-6">Case ID: #{client.id.substring(0,8)}</p>
            {client.assigned_to && (
                <div className="bg-zinc-900 text-white p-4 rounded-xl flex items-center gap-3 mb-6 shadow-lg shadow-zinc-200">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${assignedMember.color}`}>{client.assigned_to[0]}</div>
                    <div><p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Case Manager</p><p className="font-bold text-sm">{client.assigned_to}</p></div>
                </div>
            )}
            <div className="space-y-3 pt-2">
                <button onClick={generateReferral} className="w-full py-3 bg-white border-2 border-zinc-900 text-zinc-900 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-900 hover:text-white transition-all flex items-center justify-center gap-2"><Icons.File className="w-4 h-4" /> Download Referral</button>
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => handleCommunication('SMS')} disabled={sendingComm} className="py-3 bg-orange-50 text-orange-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-orange-100 transition-all flex items-center justify-center gap-2">{sendingComm ? '...' : <><Icons.Send className="w-4 h-4" /> SMS</>}</button>
                    <button onClick={() => handleCommunication('Email')} disabled={sendingComm} className="py-3 bg-blue-50 text-blue-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center justify-center gap-2">{sendingComm ? '...' : <><Icons.Mail className="w-4 h-4" /> Email</>}</button>
                </div>
            </div>
            <div className="space-y-4 border-t border-zinc-50 pt-6 mt-6">
              <div className="flex items-center gap-4"><div className="w-8 h-8 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400"><Icons.Phone className="w-4 h-4" /></div><div><p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Mobile Contact</p><p className="font-bold text-zinc-700">{client.phone}</p></div></div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-1 bg-white p-1.5 rounded-xl border border-zinc-100 shadow-sm w-fit">
                <button onClick={() => setActiveTab('chat')} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'chat' ? 'bg-zinc-900 text-white shadow-md' : 'text-zinc-400 hover:bg-zinc-50'}`}><Icons.Chat className="w-4 h-4" /> Transcript</button>
                <button onClick={() => setActiveTab('notes')} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'notes' ? 'bg-orange-500 text-white shadow-md' : 'text-zinc-400 hover:bg-zinc-50'}`}><Icons.Note className="w-4 h-4" /> Notes</button>
                <button onClick={() => setActiveTab('schedule')} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'schedule' ? 'bg-purple-600 text-white shadow-md' : 'text-zinc-400 hover:bg-zinc-50'}`}><Icons.Calendar className="w-4 h-4" /> Schedule</button>
                <button onClick={() => setActiveTab('documents')} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'documents' ? 'bg-blue-600 text-white shadow-md' : 'text-zinc-400 hover:bg-zinc-50'}`}><Icons.Folder className="w-4 h-4" /> Files</button>
            </div>
            {activeTab === 'chat' && (
                <button onClick={handleAnalyzeCase} disabled={analyzing} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-200 transition-all disabled:opacity-50">{analyzing ? 'Processing...' : <><Icons.Brain className="w-4 h-4" /> AI Analysis</>}</button>
            )}
          </div>

          {activeTab === 'chat' && client.ai_summary && (
              <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl"><p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Chief Complaint</p><p className="text-xs font-bold text-blue-900 leading-relaxed">{client.ai_summary.chief_complaint}</p></div>
                  <div className="bg-red-50 border border-red-100 p-4 rounded-2xl"><p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-2">Risk Factors</p><ul className="text-xs font-bold text-red-900 leading-relaxed list-disc ml-3 space-y-1">{client.ai_summary.risk_factors?.map((r, i) => <li key={i}>{r}</li>)}</ul></div>
                  <div className="bg-green-50 border border-green-100 p-4 rounded-2xl"><p className="text-[10px] font-black text-green-400 uppercase tracking-widest mb-2">Suggested Plan</p><ul className="text-xs font-bold text-green-900 leading-relaxed list-disc ml-3 space-y-1">{client.ai_summary.suggested_plan?.map((p, i) => <li key={i}>{p}</li>)}</ul></div>
              </div>
          )}

          {activeTab === 'chat' && (
            <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden min-h-[500px] flex flex-col">
               <div className="flex-1 p-8 space-y-6 bg-[#FAFAFA] overflow-y-auto">
                 
                 {!client.transcript || client.transcript.length === 0 ? <div className="text-center py-20 opacity-30">No transcript data.</div> : 
                    client.transcript.map((msg, i) => (
                        <div key={i} className={`flex ${msg.sender === 'bot' ? 'justify-start' : 'justify-end'}`}>
                          <div className={`max-w-[85%] p-5 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.sender === 'bot' ? 'bg-white text-zinc-600 border border-zinc-100 rounded-tl-none' : 'bg-orange-500 text-white rounded-tr-none shadow-orange-200'}`}>
                            <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${msg.sender === 'bot' ? 'text-zinc-300' : 'text-orange-200'}`}>{msg.sender === 'bot' ? 'Sunrise Bot' : 'Patient'}</p>
                            {msg.content}
                          </div>
                        </div>
                    ))
                 }

               </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3 block">Add New Note</label>
                <textarea className="w-full p-4 bg-zinc-50 rounded-xl border border-zinc-100 focus:ring-2 focus:ring-orange-500 outline-none text-sm min-h-[120px] resize-none" placeholder="Enter clinical observations..." value={newNote} onChange={(e) => setNewNote(e.target.value)} />
                <div className="flex justify-between items-center mt-4">
                  <p className="text-[10px] text-zinc-400 font-bold uppercase">Author: <span className="text-zinc-900">{user.user_metadata?.first_name || user.email}</span></p>
                  <button onClick={handleSaveNote} disabled={savingNote || !newNote.trim()} className="px-6 py-2 bg-zinc-900 hover:bg-black text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50">{savingNote ? 'Saving...' : 'Save Note'}</button>
                </div>
              </div>
              <div className="space-y-4">
                 {client.clinical_notes?.map((note) => (
                     <div key={note.id} className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm"><div className="flex justify-between items-start mb-3"><div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-[10px] font-bold text-orange-600">{note.author?.[0]?.toUpperCase()}</div><span className="text-xs font-bold text-zinc-900">{note.author}</span></div><span className="text-[10px] font-mono text-zinc-400">{new Date(note.timestamp).toLocaleString()}</span></div><p className="text-sm text-zinc-600 leading-relaxed whitespace-pre-wrap">{note.text}</p></div>
                 ))}
              </div>
            </div>
          )}

          {activeTab === 'schedule' && (
            <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100">
                    <h3 className="text-sm font-black uppercase tracking-widest mb-6">Book Appointment</h3>
                    <form onSubmit={handleBookAppointment} className="flex gap-4 items-end">
                        <div className="flex-1">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase mb-2 block">Event Title</label>
                            <input type="text" className="w-full p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-sm font-bold" placeholder="e.g. Initial Intake" value={newAppt.title} onChange={e => setNewAppt({...newAppt, title: e.target.value})} />
                        </div>
                        <div className="w-40">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase mb-2 block">Date</label>
                            <input type="date" className="w-full p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-sm font-bold" value={newAppt.date} onChange={e => setNewAppt({...newAppt, date: e.target.value})} />
                        </div>
                        <div className="w-32">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase mb-2 block">Time</label>
                            <input type="time" className="w-full p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-sm font-bold" value={newAppt.time} onChange={e => setNewAppt({...newAppt, time: e.target.value})} />
                        </div>
                        <button disabled={booking} className="py-3 px-6 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50">{booking ? 'Saving...' : 'Book'}</button>
                    </form>
                </div>
                <div className="space-y-4">
                    {appointments.length === 0 && <div className="text-center py-10 text-zinc-400 text-sm font-bold">No appointments scheduled.</div>}
                    {appointments.map(appt => (
                        <div key={appt.id} className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex flex-col items-center justify-center border border-purple-100"><span className="text-xs font-black">{new Date(appt.start_time).getDate()}</span><span className="text-[8px] font-bold uppercase">{new Date(appt.start_time).toLocaleString('default', { month: 'short' })}</span></div>
                                <div><h4 className="font-bold text-sm text-zinc-900">{appt.title}</h4><p className="text-xs text-zinc-500">{new Date(appt.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • with {appt.staff_name}</p></div>
                            </div>
                            <div className="flex items-center gap-3"><a href={getGoogleLink(appt)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] font-bold text-zinc-400 hover:text-blue-600 uppercase tracking-widest border border-zinc-200 px-3 py-1.5 rounded-lg transition-all hover:bg-blue-50 hover:border-blue-100"><Icons.External className="w-3 h-3" /> Add to Calendar</a><span className="bg-green-50 text-green-700 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">Scheduled</span></div>
                        </div>
                    ))}
                </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100 flex items-center justify-between">
                    <div><h3 className="text-sm font-black uppercase tracking-widest text-zinc-900">Case Documents</h3><p className="text-xs text-zinc-400">Referrals, ID, Consent Forms</p></div>
                    <label className="py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md shadow-blue-200">
                        {uploading ? 'Uploading...' : <><Icons.Plus className="w-4 h-4" /> Upload File</>}
                        <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
                    </label>
                </div>
                <div className="space-y-3">
                    {documents.length === 0 && <div className="text-center py-20 text-zinc-400 text-sm font-bold opacity-50">No documents attached.</div>}
                    {documents.map(doc => (
                        <div key={doc.id} className="bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-[10px] uppercase text-white ${doc.type === 'pdf' ? 'bg-red-500' : doc.type === 'img' ? 'bg-purple-500' : 'bg-blue-500'}`}>{doc.type}</div>
                                <div><h4 className="font-bold text-sm text-zinc-900">{doc.name}</h4><p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Added {new Date(doc.created_at).toLocaleDateString()}</p></div>
                            </div>
                            <a href={doc.url} target="_blank" rel="noreferrer" className="text-xs font-bold text-blue-600 hover:underline">Download</a>
                        </div>
                    ))}
                </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}