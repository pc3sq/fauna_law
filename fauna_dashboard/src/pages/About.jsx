import React from 'react';
import { ShieldCheck, Search } from 'lucide-react';
import { FaunaAntlerIcon } from '../App.jsx';

export default function About() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-zinc-200 shadow-2xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#1A1A1D] rounded-xl text-white">
            <FaunaAntlerIcon className="w-10 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#1A1A1D]">
              About FAUNA
            </h2>
            <p className="text-xs text-zinc-500">
              Smart Legal AI Practice With Legal Blueprints
            </p>
          </div>
        </div>

        <p className="text-sm text-zinc-600 leading-relaxed">
            FAUNA is designed to enhance your legal practice by automating routine tasks, allowing you to focus on 
            high-value legal work that requires your deep expertise and human judgment. We achieve this through 
            legal workflows and playbooks (collectively known as "blueprints") that can be customized
            by your firm or those in Fauna's ever expanding library of blueprints in every
            area of practice. With these blueprints, Fauna's AI agents can anticipate and handle 
            the legal tasks necessary to complete your legal matters, tailored to each client, whether that be
            drawing up contracts, initiating filings, drafting communications, and even creating customer invoices, 
            just to name a few. 
        </p>
        <p className="text-sm text-zinc-600 leading-relaxed">
            FAUNA provides a secure and confidential environment for your legal matters,
            ensuring that sensitive information is protected at all times using SOC2 and ISO 27001 compliant 
            security protocols, maintaining strict client confidentiality, and protecting attorney-client 
            privileges. We are comitted to helping you stay compliant and holding us all to the highest 
            ethical standards as legal professionals.
        </p>
        {/* Find full list of icons for the cards below at https://lucide.dev/icons  */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-zinc-100">

          <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200/70">
            <div className="flex items-center gap-2 font-medium text-sm text-[#1A1A1D]">
              <Search className="w-4 h-4 text-[#1A1A1D]" />
              Vast Library of Legal Blueprints
            </div>
            <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
              Use Fauna's library of legal blueprints to automate routine tasks and streamline your legal practice, or create your own custom blueprints to fit your firm's and clients' unique needs.
            </p>
          </div>
          <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200/70">
            <div className="flex items-center gap-2 font-medium text-sm text-[#1A1A1D]">
              <ShieldCheck className="w-4 h-4 text-[#1A1A1D]" />
              Attorney Client Privilege
            </div>
            <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
               Privilege data and communications are kept secure and confidential, ensuring that sensitive information remains protected.
            </p>
          </div>
        <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200/70">
            <div className="flex items-center gap-2 font-medium text-sm text-[#1A1A1D]">
              <ShieldCheck className="w-4 h-4 text-[#1A1A1D]" />
              SOC2 Compliant Security
            </div>
            <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
               Client data is scrubbed and encrypted, ensuring that sensitive information remains confidential and secure.
            </p>
          </div>
                <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200/70">
            <div className="flex items-center gap-2 font-medium text-sm text-[#1A1A1D]">
              <ShieldCheck className="w-4 h-4 text-[#1A1A1D]" />
              **Additional Cards
            </div>
            <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
               Lorem ipsum dolor sit amet consectetur adipisicing elit. Minima rem voluptas obcaecati omnis perferendis reprehenderit aperiam! Cupiditate exercitationem modi, ipsum tempore culpa voluptate accusamus tenetur, fugiat, temporibus quaerat dicta eaque.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
