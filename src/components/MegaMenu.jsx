"use client";
import React, { useMemo } from 'react';
import MegaMenuPanel from './MegaMenuPanel';
import { buildMenuGroups } from '../lib/menuGroups';
import {
  PieChart, BookOpen, Scale, Code, Landmark,
  Calculator, Receipt, Shield, ShieldAlert, FlaskConical, Lightbulb,
  BadgeDollarSign, Coins, Clapperboard, ScrollText, HandCoins, Wallet,
  Briefcase, Globe2, Building, FileSpreadsheet, WalletCards, PiggyBank,
  ChartBar, Users, HeartPulse, Banknote, ChartLine, Sparkles,
  Mail, Smartphone, Lock, Rocket, Cloud, Layers, Database, Bitcoin,
  TrendingUp, FileText,
} from 'lucide-react';

const menuData = {
  Taxation: {
    to: '/taxation',
    icon: <PieChart size={18} />,
    sections: [
      {
        title: 'Corporate & Business Tax',
        items: [
          { label: 'Corporation Tax', desc: 'Compliance & returns', to: '/taxation/company-tax-return-accountants', icon: <Calculator size={16} />, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Value Added Tax', desc: 'VAT registration & filings', to: '/taxation/vat-accountants', icon: <Receipt size={16} />, color: 'bg-sky-50 text-sky-600' },
          { label: 'Tax Investigation', desc: 'Expert defense & guidance', to: '/taxation/tax-investigation-insurance', icon: <ShieldAlert size={16} />, color: 'bg-rose-50 text-rose-600' },
          { label: 'Research & Development', desc: 'Incentives & claims', to: '/taxation/rd/', icon: <FlaskConical size={16} />, color: 'bg-violet-50 text-violet-600' },
          { label: 'Tax Advisory', desc: 'Strategic planning advice', to: '/taxation/tax-advisors', icon: <Lightbulb size={16} />, color: 'bg-amber-50 text-amber-600' },
          { label: 'EMI Scheme', desc: 'Employee share plans', to: '/taxation/emi-schemes', icon: <BadgeDollarSign size={16} />, color: 'bg-green-50 text-green-600' },
          { label: 'SEIS and EIS Accountants', desc: 'Investment scheme support', to: '/taxation/seis-tax-relief', icon: <Coins size={16} />, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Film Tax Relief', desc: 'Relief & compliance', to: '/taxation/film-tax-relief', icon: <Clapperboard size={16} />, color: 'bg-pink-50 text-pink-600' },
        ]
      },
      {
        title: 'Private & Personal Tax',
        items: [
          { label: 'Inheritance Tax', desc: 'Strategic wealth planning', to: '/taxation/inheritance-tax-planning', icon: <ScrollText size={16} />, color: 'bg-orange-50 text-orange-600' },
          { label: 'Capital Gains Tax', desc: 'Asset disposal planning', to: '/taxation/capital-gains-tax-accountants', icon: <TrendingUp size={16} />, color: 'bg-teal-50 text-teal-600' },
          { label: 'Estate Tax Planning', desc: 'Future security planning', to: '/taxation/estate-property-tax-planning', icon: <Landmark size={16} />, color: 'bg-blue-50 text-blue-600' },
          { label: 'Non-UK Resident', desc: 'Expat tax solutions', to: '/taxation/non-uk-resident-taxation', icon: <Globe2 size={16} />, color: 'bg-cyan-50 text-cyan-600' },
          { label: 'LET Property Campaign', desc: 'Property income compliance', to: '/taxation/let-property-campaign', icon: <Building size={16} />, color: 'bg-amber-50 text-amber-600' },
          { label: 'Worldwide Disclosure Facility', desc: 'Offshore compliance', to: '/taxation/worldwide-disclosure-facility', icon: <Globe2 size={16} />, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Cryptocurrency', desc: 'Digital asset tax advice', to: '/taxation/cryptocurrency', icon: <Bitcoin size={16} />, color: 'bg-violet-50 text-violet-600' },
          { label: 'Income Tax', desc: 'Personal tax efficiency', to: '/taxation/personal-income-tax', icon: <Wallet size={16} />, color: 'bg-emerald-50 text-emerald-600' },
        ]
      }
    ]
  },
  Accounts: {
    to: '/accounts',
    icon: <BookOpen size={18} />,
    sections: [
      {
        title: 'Accounting Services',
        items: [
          { label: 'Bookkeeping', to: '/accounts/bookkeeping-services', icon: <FileSpreadsheet size={16} />, color: 'bg-sky-50 text-sky-600' },
          { label: 'Statutory Accounts', to: '/accounts/statutory-accounts', icon: <FileText size={16} />, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Management Accounts', to: '/accounts/management-accounts', icon: <ChartBar size={16} />, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Payroll Services', to: '/accounts/payroll-services', icon: <Users size={16} />, color: 'bg-teal-50 text-teal-600' },
          { label: 'Self-Assessment & Tax Return', to: '/accounts/self-assessment', icon: <Calculator size={16} />, color: 'bg-orange-50 text-orange-600' },
          { label: 'Pension & Auto Enrolment', to: '/accounts/auto-enrolment-pension-contributions', icon: <PiggyBank size={16} />, color: 'bg-amber-50 text-amber-600' },
          { label: 'Consolidated Accounts', to: '/accounts/consolidated-accounts', icon: <Layers size={16} />, color: 'bg-violet-50 text-violet-600' },
          { label: 'Financial Forecasting', to: '/accounts/financial-forecasting', icon: <ChartLine size={16} />, color: 'bg-rose-50 text-rose-600' },
          { label: 'Cashflow Forecasting', to: '/accounts/cash-flow-forecasting', icon: <Banknote size={16} />, color: 'bg-green-50 text-green-600' },
        ]
      }
    ]
  },
  Legal: {
    to: '/legal',
    icon: <Scale size={18} />,
    sections: [
      {
        title: 'Legal & Secretarial',
        items: [
          { label: 'Company Formation', desc: 'Setup & registration', to: '/legal/formation', icon: <Building size={16} />, color: 'bg-blue-50 text-blue-600' },
        ]
      }
    ]
  },
  Software: {
    to: '/software',
    icon: <Code size={18} />,
    sections: [
      {
        title: 'Financial Software',
        items: [
          { label: 'Xero', desc: 'Cloud accounting', to: '/software/xero', icon: <Cloud size={16} />, color: 'bg-sky-50 text-sky-600' },
          { label: 'QuickBooks', desc: 'Business finance', to: '/software/quickbooks', icon: <Briefcase size={16} />, color: 'bg-emerald-50 text-emerald-600' },
        ]
      }
    ]
  },
  Banks: {
    to: '/banks',
    icon: <Landmark size={18} />,
    sections: [
      {
        title: 'Banking Solutions',
        items: [
          { label: 'Starling', desc: 'Digital banking', to: '/banks/starling', icon: <Landmark size={16} />, color: 'bg-violet-50 text-violet-600' },
          { label: 'Monzo', desc: 'Smart accounts', to: '/banks/monzo', icon: <WalletCards size={16} />, color: 'bg-pink-50 text-pink-600' },
        ]
      }
    ]
  }
};

const MegaMenu = ({ items = [], label = 'Services' }) => {
  const groups = useMemo(() => buildMenuGroups(items, menuData, label), [items, label]);
  return <MegaMenuPanel label={label} groups={groups} />;
};

export { menuData as servicesMenuData };
export default MegaMenu;
