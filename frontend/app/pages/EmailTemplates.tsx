import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Edit3, Eye, Send, Clock, Plane, AlertTriangle, Users, TrendingUp, Wrench, Plus, Search, Settings, Code, Save } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'sonner';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  category: 'system' | 'operations' | 'reports' | 'alerts';
  icon: any;
  color: string;
  variables: string[];
  htmlContent: string;
  textContent: string;
  enabled: boolean;
  lastModified: string;
}

const EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'welcome',
    name: 'Welcome Email',
    subject: 'Welcome to {{airlineName}} - Your Aviation Journey Begins! ✈️',
    category: 'system',
    icon: Mail,
    color: 'cyan',
    variables: ['{{playerName}}', '{{airlineName}}', '{{serverName}}', '{{registrationDate}}'],
    htmlContent: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0f1420 0%, #1a1f2e 100%); color: white; border-radius: 16px; overflow: hidden;">
  <div style="background: linear-gradient(90deg, #06b6d4 0%, #a855f7 100%); padding: 40px 20px; text-align: center;">
    <h1 style="margin: 0; font-size: 32px; font-weight: bold;">Welcome to {{airlineName}}!</h1>
    <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Your Aviation Empire Starts Now</p>
  </div>
  
  <div style="padding: 40px 30px;">
    <p style="font-size: 18px; margin: 0 0 20px 0;">Hello <strong>{{playerName}}</strong>,</p>
    
    <p style="line-height: 1.6; color: #d1d5db; margin-bottom: 20px;">
      Congratulations on joining Flight Manager: PRO! You're now part of the most realistic airline simulation game. 
      Your journey as an airline CEO begins on <strong>{{serverName}}</strong> server.
    </p>
    
    <div style="background: rgba(6, 182, 212, 0.1); border: 1px solid rgba(6, 182, 212, 0.3); border-radius: 12px; padding: 20px; margin: 30px 0;">
      <h3 style="margin: 0 0 15px 0; color: #06b6d4;">🚀 Quick Start Guide:</h3>
      <ul style="margin: 0; padding-left: 20px; color: #d1d5db;">
        <li style="margin-bottom: 10px;">Purchase your first aircraft from the Aircraft Market</li>
        <li style="margin-bottom: 10px;">Create profitable routes between airports</li>
        <li style="margin-bottom: 10px;">Hire staff (pilots, mechanics, ground crew)</li>
        <li style="margin-bottom: 10px;">Set competitive ticket prices</li>
        <li>Monitor your finances and expand strategically</li>
      </ul>
    </div>
    
    <p style="line-height: 1.6; color: #d1d5db; margin-bottom: 30px;">
      Remember: The game advances every hour. Plan your operations wisely and watch your airline grow!
    </p>
    
    <div style="text-align: center;">
      <a href="https://flightmanagerpro.com/dashboard" style="display: inline-block; background: linear-gradient(90deg, #06b6d4 0%, #a855f7 100%); color: white; padding: 15px 40px; border-radius: 8px; text-decoration: none; font-weight: bold;">
        Go to Dashboard
      </a>
    </div>
  </div>
  
  <div style="background: rgba(0,0,0,0.3); padding: 20px; text-align: center; font-size: 12px; color: #9ca3af;">
    <p style="margin: 0;">Registration Date: {{registrationDate}}</p>
    <p style="margin: 10px 0 0 0;">© 2024 Flight Manager: PRO. All rights reserved.</p>
  </div>
</div>`,
    textContent: `Welcome to {{airlineName}}!\n\nHello {{playerName}},\n\nCongratulations on joining Flight Manager: PRO! Your journey as an airline CEO begins on {{serverName}} server.\n\nQuick Start:\n- Purchase your first aircraft\n- Create profitable routes\n- Hire staff\n- Set competitive prices\n- Expand strategically\n\nRegistration: {{registrationDate}}`,
    enabled: true,
    lastModified: '2024-02-18',
  },
  {
    id: 'flight-confirmation',
    name: 'Flight Booking Confirmation',
    subject: 'Flight {{flightNumber}}: {{origin}} → {{destination}} Confirmed ✓',
    category: 'operations',
    icon: Plane,
    color: 'purple',
    variables: ['{{flightNumber}}', '{{origin}}', '{{destination}}', '{{departureTime}}', '{{aircraft}}', '{{seatClass}}', '{{price}}'],
    htmlContent: '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f1420; color: white; border-radius: 16px; overflow: hidden; border: 2px solid rgba(168, 85, 247, 0.3);">\n  <div style="background: linear-gradient(90deg, #a855f7 0%, #ec4899 100%); padding: 30px 20px; text-align: center;">\n    <h1 style="margin: 0; font-size: 28px;">✓ Booking Confirmed</h1>\n  </div>\n  \n  <div style="padding: 30px;">\n    <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 12px; padding: 25px; margin-bottom: 25px;">\n      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">\n        <div>\n          <p style="margin: 0; color: #a855f7; font-size: 12px;">FROM</p>\n          <h2 style="margin: 5px 0 0 0; font-size: 32px;">{{origin}}</h2>\n        </div>\n        <div style="color: #ec4899; font-size: 24px;">✈️</div>\n        <div style="text-align: right;">\n          <p style="margin: 0; color: #ec4899; font-size: 12px;">TO</p>\n          <h2 style="margin: 5px 0 0 0; font-size: 32px;">{{destination}}</h2>\n        </div>\n      </div>\n      \n      <div style="border-top: 1px solid rgba(168, 85, 247, 0.3); padding-top: 20px;">\n        <table style="width: 100%; color: #d1d5db;">\n          <tr>\n            <td style="padding: 8px 0;"><strong>Flight Number:</strong></td>\n            <td style="text-align: right;">{{flightNumber}}</td>\n          </tr>\n          <tr>\n            <td style="padding: 8px 0;"><strong>Departure:</strong></td>\n            <td style="text-align: right;">{{departureTime}}</td>\n          </tr>\n          <tr>\n            <td style="padding: 8px 0;"><strong>Aircraft:</strong></td>\n            <td style="text-align: right;">{{aircraft}}</td>\n          </tr>\n          <tr>\n            <td style="padding: 8px 0;"><strong>Class:</strong></td>\n            <td style="text-align: right;">{{seatClass}}</td>\n          </tr>\n          <tr style="border-top: 1px solid rgba(168, 85, 247, 0.3);">\n            <td style="padding: 15px 0 0 0;"><strong style="font-size: 18px;">Total Price:</strong></td>\n            <td style="text-align: right; padding: 15px 0 0 0;"><strong style="font-size: 24px; color: #a855f7;">${{price}}</strong></td>\n          </tr>\n        </table>\n      </div>\n    </div>\n    \n    <p style="color: #9ca3af; font-size: 14px; text-align: center; margin: 0;">\n      Please arrive at the airport at least 2 hours before departure.\n    </p>\n  </div>\n</div>',
    textContent: 'Flight Booking Confirmed\\\\n\\\\nFlight: {{flightNumber}}\\\\n{{origin}} → {{destination}}\\\\nDeparture: {{departureTime}}\\\\nAircraft: {{aircraft}}\\\\nClass: {{seatClass}}\\\\nPrice: ${{price}}\\\\n\\\\nPlease arrive 2 hours before departure.',
    enabled: true,
    lastModified: '2024-02-18',
  },
  {
    id: 'flight-delay',
    name: 'Flight Delay/Cancellation',
    subject: '⚠️ Flight {{flightNumber}} - Important Update',
    category: 'alerts',
    icon: AlertTriangle,
    color: 'red',
    variables: ['{{flightNumber}}', '{{origin}}', '{{destination}}', '{{status}}', '{{reason}}', '{{newTime}}'],
    htmlContent: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f1420; color: white; border-radius: 16px; overflow: hidden; border: 2px solid rgba(239, 68, 68, 0.5);">
  <div style="background: linear-gradient(90deg, #ef4444 0%, #f97316 100%); padding: 30px 20px; text-align: center;">
    <h1 style="margin: 0; font-size: 28px;">⚠️ Flight Status Update</h1>
  </div>
  
  <div style="padding: 30px;">
    <div style="background: rgba(239, 68, 68, 0.15); border: 2px solid rgba(239, 68, 68, 0.4); border-radius: 12px; padding: 25px; margin-bottom: 25px;">
      <h2 style="margin: 0 0 15px 0; color: #ef4444; font-size: 24px;">Flight {{flightNumber}}</h2>
      <p style="margin: 0; font-size: 18px; color: #d1d5db;">{{origin}} → {{destination}}</p>
      <div style="margin-top: 20px; padding: 15px; background: rgba(0,0,0,0.3); border-radius: 8px;">
        <p style="margin: 0; color: #fbbf24; font-size: 16px;"><strong>Status:</strong> {{status}}</p>
      </div>
    </div>
    
    <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 25px;">
      <h3 style="margin: 0 0 10px 0; color: #a855f7;">Reason:</h3>
      <p style="margin: 0; color: #d1d5db; line-height: 1.6;">{{reason}}</p>
    </div>
    
    <div style="background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.3); border-radius: 12px; padding: 20px;">
      <h3 style="margin: 0 0 10px 0; color: #22c55e;">New Departure Time:</h3>
      <p style="margin: 0; font-size: 24px; font-weight: bold; color: #22c55e;">{{newTime}}</p>
    </div>
    
    <p style="margin-top: 30px; color: #9ca3af; text-align: center; font-size: 14px;">
      We apologize for any inconvenience. Our team is working to ensure your comfort.
    </p>
  </div>
</div>`,
    textContent: `⚠️ Flight Status Update\n\nFlight {{flightNumber}}: {{origin}} → {{destination}}\nStatus: {{status}}\nReason: {{reason}}\nNew Time: {{newTime}}\n\nWe apologize for the inconvenience.`,
    enabled: true,
    lastModified: '2024-02-18',
  },
  {
    id: 'alliance-invite',
    name: 'Alliance Invitation',
    subject: '🤝 You\'ve been invited to join {{allianceName}} Alliance',
    category: 'system',
    icon: Users,
    color: 'green',
    variables: ['{{playerName}}', '{{allianceName}}', '{{inviterName}}', '{{allianceMembers}}', '{{allianceLevel}}'],
    htmlContent: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f1420; color: white; border-radius: 16px; overflow: hidden; border: 2px solid rgba(34, 197, 94, 0.3);">
  <div style="background: linear-gradient(90deg, #22c55e 0%, #10b981 100%); padding: 30px 20px; text-align: center;">
    <h1 style="margin: 0; font-size: 28px;">🤝 Alliance Invitation</h1>
  </div>
  
  <div style="padding: 30px;">
    <p style="font-size: 18px; margin: 0 0 20px 0;">Hello <strong>{{playerName}}</strong>,</p>
    
    <p style="line-height: 1.6; color: #d1d5db; margin-bottom: 25px;">
      <strong style="color: #22c55e;">{{inviterName}}</strong> has invited you to join the <strong style="color: #22c55e;">{{allianceName}}</strong> alliance!
    </p>
    
    <div style="background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.3); border-radius: 12px; padding: 25px; margin-bottom: 25px;">
      <h3 style="margin: 0 0 20px 0; color: #22c55e; text-align: center;">Alliance Details</h3>
      <table style="width: 100%; color: #d1d5db;">
        <tr>
          <td style="padding: 10px 0;"><strong>Alliance Name:</strong></td>
          <td style="text-align: right; color: #22c55e;">{{allianceName}}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0;"><strong>Current Members:</strong></td>
          <td style="text-align: right;">{{allianceMembers}}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0;"><strong>Alliance Level:</strong></td>
          <td style="text-align: right;">{{allianceLevel}}</td>
        </tr>
      </table>
    </div>
    
    <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 30px;">
      <h3 style="margin: 0 0 15px 0; color: #a855f7;">✨ Alliance Benefits:</h3>
      <ul style="margin: 0; padding-left: 20px; color: #d1d5db;">
        <li style="margin-bottom: 10px;">Shared route networks and code-sharing</li>
        <li style="margin-bottom: 10px;">Bulk fuel purchasing discounts</li>
        <li style="margin-bottom: 10px;">Joint marketing campaigns</li>
        <li style="margin-bottom: 10px;">Alliance-exclusive airports and slots</li>
        <li>Cooperative events and challenges</li>
      </ul>
    </div>
    
    <div style="text-align: center;">
      <a href="https://flightmanagerpro.com/alliances/accept" style="display: inline-block; background: linear-gradient(90deg, #22c55e 0%, #10b981 100%); color: white; padding: 15px 40px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-right: 10px;">
        Accept Invitation
      </a>
      <a href="https://flightmanagerpro.com/alliances/decline" style="display: inline-block; background: rgba(239, 68, 68, 0.2); border: 1px solid rgba(239, 68, 68, 0.5); color: #ef4444; padding: 15px 40px; border-radius: 8px; text-decoration: none; font-weight: bold;">
        Decline
      </a>
    </div>
  </div>
</div>`,
    textContent: `Alliance Invitation\n\nHello {{playerName}},\n\n{{inviterName}} invited you to join {{allianceName}} alliance!\n\nAlliance: {{allianceName}}\nMembers: {{allianceMembers}}\nLevel: {{allianceLevel}}\n\nBenefits:\n- Shared routes\n- Fuel discounts\n- Joint marketing\n- Exclusive airports`,
    enabled: true,
    lastModified: '2024-02-18',
  },
  {
    id: 'monthly-report',
    name: 'Monthly Performance Report',
    subject: '📊 {{airlineName}} - Monthly Report for {{month}}',
    category: 'reports',
    icon: TrendingUp,
    color: 'blue',
    variables: ['{{airlineName}}', '{{month}}', '{{revenue}}', '{{profit}}', '{{flights}}', '{{passengers}}', '{{loadFactor}}'],
    htmlContent: '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f1420; color: white; border-radius: 16px; overflow: hidden; border: 2px solid rgba(59, 130, 246, 0.3);">\n  <div style="background: linear-gradient(90deg, #3b82f6 0%, #06b6d4 100%); padding: 30px 20px; text-align: center;">\n    <h1 style="margin: 0; font-size: 28px;">📊 Monthly Report</h1>\n    <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">{{month}}</p>\n  </div>\n  \n  <div style="padding: 30px;">\n    <h2 style="margin: 0 0 20px 0; color: #3b82f6;">{{airlineName}} Performance</h2>\n    \n    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 30px;">\n      <div style="background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.3); border-radius: 12px; padding: 20px; text-align: center;">\n        <p style="margin: 0; font-size: 12px; color: #9ca3af; text-transform: uppercase;">Revenue</p>\n        <p style="margin: 10px 0 0 0; font-size: 28px; font-weight: bold; color: #22c55e;">${{revenue}}</p>\n      </div>\n      <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 12px; padding: 20px; text-align: center;">\n        <p style="margin: 0; font-size: 12px; color: #9ca3af; text-transform: uppercase;">Profit</p>\n        <p style="margin: 10px 0 0 0; font-size: 28px; font-weight: bold; color: #a855f7;">${{profit}}</p>\n      </div>\n    </div>\n    \n    <div style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 12px; padding: 25px; margin-bottom: 25px;">\n      <h3 style="margin: 0 0 20px 0; color: #3b82f6;">📈 Key Metrics</h3>\n      <table style="width: 100%; color: #d1d5db;">\n        <tr>\n          <td style="padding: 12px 0; border-bottom: 1px solid rgba(59, 130, 246, 0.2);">\n            <strong>Total Flights:</strong>\n          </td>\n          <td style="text-align: right; padding: 12px 0; border-bottom: 1px solid rgba(59, 130, 246, 0.2); color: #3b82f6; font-weight: bold;">\n            {{flights}}\n          </td>\n        </tr>\n        <tr>\n          <td style="padding: 12px 0; border-bottom: 1px solid rgba(59, 130, 246, 0.2);">\n            <strong>Passengers Carried:</strong>\n          </td>\n          <td style="text-align: right; padding: 12px 0; border-bottom: 1px solid rgba(59, 130, 246, 0.2); color: #06b6d4; font-weight: bold;">\n            {{passengers}}\n          </td>\n        </tr>\n        <tr>\n          <td style="padding: 12px 0;">\n            <strong>Average Load Factor:</strong>\n          </td>\n          <td style="text-align: right; padding: 12px 0; color: #22c55e; font-weight: bold;">\n            {{loadFactor}}%\n          </td>\n        </tr>\n      </table>\n    </div>\n    \n    <p style="color: #9ca3af; text-align: center; font-size: 14px; margin: 0;">\n      Keep up the excellent work! Your airline is on the path to success. 🚀\n    </p>\n  </div>\n</div>',
    textContent: 'Monthly Report - {{month}}\\n\\n{{airlineName}} Performance:\\n\\nRevenue: ${{revenue}}\\nProfit: ${{profit}}\\nFlights: {{flights}}\\nPassengers: {{passengers}}\\nLoad Factor: {{loadFactor}}%\\n\\nKeep up the excellent work!',
    enabled: true,
    lastModified: '2024-02-18',
  },
  {
    id: 'maintenance-alert',
    name: 'Aircraft Maintenance Alert',
    subject: '🔧 Maintenance Required - {{aircraft}} ({{registration}})',
    category: 'alerts',
    icon: Wrench,
    color: 'orange',
    variables: ['{{aircraft}}', '{{registration}}', '{{maintenanceType}}', '{{dueDate}}', '{{estimatedCost}}', '{{estimatedTime}}'],
    htmlContent: '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f1420; color: white; border-radius: 16px; overflow: hidden; border: 2px solid rgba(251, 146, 60, 0.3);">\n  <div style="background: linear-gradient(90deg, #f97316 0%, #fb923c 100%); padding: 30px 20px; text-align: center;">\n    <h1 style="margin: 0; font-size: 28px;">🔧 Maintenance Alert</h1>\n  </div>\n  \n  <div style="padding: 30px;">\n    <div style="background: rgba(251, 146, 60, 0.15); border: 2px solid rgba(251, 146, 60, 0.4); border-radius: 12px; padding: 25px; margin-bottom: 25px;">\n      <h2 style="margin: 0 0 10px 0; color: #fb923c; font-size: 24px;">{{aircraft}}</h2>\n      <p style="margin: 0; font-size: 16px; color: #9ca3af;">Registration: {{registration}}</p>\n      \n      <div style="margin-top: 20px; padding: 15px; background: rgba(0,0,0,0.3); border-radius: 8px;">\n        <p style="margin: 0; color: #fbbf24; font-size: 16px;"><strong>Maintenance Type:</strong> {{maintenanceType}}</p>\n      </div>\n    </div>\n    \n    <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 25px;">\n      <h3 style="margin: 0 0 15px 0; color: #ef4444;">⚠️ Important Information:</h3>\n      <table style="width: 100%; color: #d1d5db;">\n        <tr>\n          <td style="padding: 10px 0;"><strong>Due Date:</strong></td>\n          <td style="text-align: right; color: #ef4444;">{{dueDate}}</td>\n        </tr>\n        <tr>\n          <td style="padding: 10px 0;"><strong>Estimated Cost:</strong></td>\n          <td style="text-align: right; color: #fbbf24;">${{estimatedCost}}</td>\n        </tr>\n        <tr>\n          <td style="padding: 10px 0;"><strong>Estimated Time:</strong></td>\n          <td style="text-align: right;">{{estimatedTime}}</td>\n        </tr>\n      </table>\n    </div>\n    \n    <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 30px;">\n      <p style="margin: 0; color: #d1d5db; line-height: 1.6;">\n        This aircraft requires scheduled maintenance to ensure safety and airworthiness. \n        Please schedule the maintenance as soon as possible to avoid flight disruptions.\n      </p>\n    </div>\n    \n    <div style="text-align: center;">\n      <a href="https://flightmanagerpro.com/maintenance/schedule" style="display: inline-block; background: linear-gradient(90deg, #f97316 0%, #fb923c 100%); color: white; padding: 15px 40px; border-radius: 8px; text-decoration: none; font-weight: bold;">\n        Schedule Maintenance\n      </a>\n    </div>\n  </div>\n</div>',
    textContent: '🔧 Maintenance Alert\\n\\nAircraft: {{aircraft}} ({{registration}})\\nType: {{maintenanceType}}\\nDue: {{dueDate}}\\nCost: ${{estimatedCost}}\\nTime: {{estimatedTime}}\\n\\nPlease schedule maintenance to avoid disruptions.',
    enabled: true,
    lastModified: '2024-02-18',
  },
];

export default function EmailTemplates() {
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewMode, setPreviewMode] = useState<'html' | 'text'>('html');

  const filteredTemplates = EMAIL_TEMPLATES.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryColor = (category: string) => {
    const colors = {
      system: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
      operations: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      reports: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      alerts: 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    return colors[category as keyof typeof colors] || colors.system;
  };

  const getColorClasses = (color: string) => {
    const colorMap: any = {
      cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', text: 'text-cyan-400', hover: 'hover:border-cyan-500' },
      purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400', hover: 'hover:border-purple-500' },
      red: { bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-400', hover: 'hover:border-red-500' },
      green: { bg: 'bg-green-500/10', border: 'border-green-500/30', text: 'text-green-400', hover: 'hover:border-green-500' },
      blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400', hover: 'hover:border-blue-500' },
      orange: { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400', hover: 'hover:border-orange-500' },
    };
    return colorMap[color] || colorMap.cyan;
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white p-4 lg:p-6 xl:p-8">
      {/* Header */}
      <div className="max-w-[1920px] mx-auto mb-6 lg:mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-6">
          <div>
            <h1 className="text-2xl lg:text-3xl xl:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
              Email Templates
            </h1>
            <p className="text-sm lg:text-base text-gray-400">
              Manage and customize email notifications for your airline
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
              <Plus className="w-4 h-4 mr-2" />
              New Template
            </Button>
            <Button variant="outline" className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="max-w-[1920px] mx-auto mb-6">
        <Card className="bg-[#0f1420] border-cyan-500/30 p-4 lg:p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-[#1a1f2e] border-gray-600 text-white"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0">
              {['all', 'system', 'operations', 'reports', 'alerts'].map((category) => (
                <Button
                  key={category}
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className={`capitalize whitespace-nowrap ${
                    selectedCategory === category
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                      : 'border-gray-600 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Templates Grid */}
      <div className="max-w-[1920px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4 lg:gap-6">
          {filteredTemplates.map((template) => {
            const Icon = template.icon;
            const colors = getColorClasses(template.color);
            
            return (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  className={`${colors.bg} border ${colors.border} ${colors.hover} p-4 lg:p-6 cursor-pointer transition-all`}
                  onClick={() => {
                    setSelectedTemplate(template);
                    setIsEditing(false);
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl ${colors.bg} border ${colors.border} flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 lg:w-6 lg:h-6 ${colors.text}`} />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-sm lg:text-base">{template.name}</h3>
                        <Badge className={`${getCategoryColor(template.category)} text-xs mt-1`}>
                          {template.category}
                        </Badge>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded ${template.enabled ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                      <p className="text-xs font-medium">{template.enabled ? 'Enabled' : 'Disabled'}</p>
                    </div>
                  </div>

                  <p className={`text-sm ${colors.text} mb-3`}>{template.subject}</p>

                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <Code className="w-3 h-3" />
                      <span>{template.variables.length} variables</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{template.lastModified}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button
                      size="sm"
                      className={`flex-1 ${colors.bg} hover:opacity-80 ${colors.text} border ${colors.border}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTemplate(template);
                        setIsEditing(true);
                      }}
                    >
                      <Edit3 className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-gray-600 text-gray-400 hover:bg-gray-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        toast.success('Test email sent!');
                      }}
                    >
                      <Send className="w-3 h-3 mr-1" />
                      Test
                    </Button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Template Preview/Edit Dialog */}
      <Dialog open={selectedTemplate !== null} onOpenChange={() => setSelectedTemplate(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden bg-[#0f1420] border-2 border-cyan-500/30 text-white">
          {selectedTemplate && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {(() => {
                      const Icon = selectedTemplate.icon;
                      const colors = getColorClasses(selectedTemplate.color);
                      return <Icon className={`w-6 h-6 ${colors.text}`} />;
                    })()}
                    <DialogTitle className="text-xl lg:text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                      {selectedTemplate.name}
                    </DialogTitle>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={isEditing ? 'default' : 'outline'}
                      onClick={() => setIsEditing(!isEditing)}
                      className={isEditing ? 'bg-cyan-500 hover:bg-cyan-600' : 'border-cyan-500/30'}
                    >
                      <Edit3 className="w-4 h-4 mr-1" />
                      {isEditing ? 'Editing' : 'Edit'}
                    </Button>
                  </div>
                </div>
              </DialogHeader>

              <Tabs defaultValue="preview" className="mt-4">
                <TabsList className="bg-[#1a1f2e] border border-cyan-500/20">
                  <TabsTrigger value="preview" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                    <Eye className="w-4 h-4 mr-2" />
                    Preview
                  </TabsTrigger>
                  <TabsTrigger value="html" className="data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400">
                    <Code className="w-4 h-4 mr-2" />
                    HTML
                  </TabsTrigger>
                  <TabsTrigger value="variables" className="data-[state=active]:bg-pink-500/20 data-[state=active]:text-pink-400">
                    <Settings className="w-4 h-4 mr-2" />
                    Variables
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="preview" className="mt-4 max-h-[60vh] overflow-y-auto">
                  {/* Subject Preview */}
                  <div className="mb-4 p-4 bg-[#1a1f2e] border border-cyan-500/20 rounded-lg">
                    <Label className="text-xs text-gray-400 mb-2 block">Subject Line:</Label>
                    {isEditing ? (
                      <Input
                        value={selectedTemplate.subject}
                        className="bg-[#0f1420] border-cyan-500/30"
                      />
                    ) : (
                      <p className="text-white font-medium">{selectedTemplate.subject}</p>
                    )}
                  </div>

                  {/* Email Preview */}
                  <div className="bg-gray-100 p-4 rounded-lg">
                    <div className="flex gap-2 mb-2">
                      <Button
                        size="sm"
                        variant={previewMode === 'html' ? 'default' : 'outline'}
                        onClick={() => setPreviewMode('html')}
                        className="text-xs"
                      >
                        HTML
                      </Button>
                      <Button
                        size="sm"
                        variant={previewMode === 'text' ? 'default' : 'outline'}
                        onClick={() => setPreviewMode('text')}
                        className="text-xs"
                      >
                        Plain Text
                      </Button>
                    </div>
                    {previewMode === 'html' ? (
                      <div dangerouslySetInnerHTML={{ __html: selectedTemplate.htmlContent }} />
                    ) : (
                      <pre className="bg-white p-4 rounded text-black text-sm whitespace-pre-wrap">
                        {selectedTemplate.textContent}
                      </pre>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="html" className="mt-4">
                  <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                    <div>
                      <Label className="text-sm text-gray-300 mb-2 block">HTML Content:</Label>
                      <Textarea
                        value={selectedTemplate.htmlContent}
                        className="bg-[#1a1f2e] border-purple-500/30 text-white font-mono text-xs min-h-[300px]"
                        readOnly={!isEditing}
                      />
                    </div>
                    <div>
                      <Label className="text-sm text-gray-300 mb-2 block">Plain Text Content:</Label>
                      <Textarea
                        value={selectedTemplate.textContent}
                        className="bg-[#1a1f2e] border-purple-500/30 text-white font-mono text-xs min-h-[150px]"
                        readOnly={!isEditing}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="variables" className="mt-4">
                  <div className="space-y-4">
                    <div className="bg-[#1a1f2e] border border-pink-500/20 rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-pink-400 mb-3">Available Variables:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {selectedTemplate.variables.map((variable) => (
                          <div
                            key={variable}
                            className="bg-[#0f1420] border border-pink-500/20 rounded px-3 py-2 font-mono text-xs text-pink-300"
                          >
                            {variable}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4">
                      <p className="text-sm text-gray-300">
                        <strong className="text-cyan-400">Tip:</strong> Use these variables in your email template. 
                        They will be automatically replaced with actual values when the email is sent.
                      </p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {isEditing && (
                <div className="flex gap-3 mt-4 pt-4 border-t border-gray-700">
                  <Button
                    variant="outline"
                    className="flex-1 border-gray-600 text-gray-300"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
                    onClick={() => {
                      toast.success('Template saved successfully!');
                      setIsEditing(false);
                    }}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}