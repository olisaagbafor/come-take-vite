import React, { useEffect } from 'react'

const AccountDeletion = () => {

    useEffect(() => {
        window.scrollTo(0, 0)
    },[])

  return (
    <div className='mt-20 mx-[2rem] lg:mx-[4rem] mb-20'>
        <div className='max-w-4xl mx-auto bg-white p-8 lg:p-12 rounded-2xl shadow-sm border border-gray-100'>
            <h1 className='font-[700] text-[32px] text-primary-color mb-6'>Account Deletion Request</h1>
            
            <div className='flex flex-col gap-8'>
                <section>
                    <h2 className='font-[600] text-[20px] mb-2 text-gray-800'>App Information</h2>
                    <div className='bg-gray-50 p-4 rounded-lg'>
                        <p><span className='font-semibold'>App Name:</span> ComeTake</p>
                        <p><span className='font-semibold'>Developer:</span> ComeTake Media</p>
                    </div>
                </section>

                <section>
                    <h2 className='font-[600] text-[20px] mb-2 text-gray-800'>How to delete your account</h2>
                    <p className='text-gray-600 bg-blue-50 border-l-4 border-primary-color p-4 rounded'>
                        To request account deletion, email <a href="mailto:support@cometake.net" className='text-primary-color font-bold underline'>support@cometake.net</a>
                    </p>
                </section>

                <section>
                    <h2 className='font-[600] text-[20px] mb-2 text-gray-800'>What data is deleted?</h2>
                    <p className='text-gray-600 mb-2'>Upon processing your deletion request, the following information will be permanently removed from our active systems:</p>
                    <ul className='list-disc ml-6 text-gray-600 flex flex-col gap-1'>
                        <li>Personal profile information (Full name, address, phone number)</li>
                        <li>Login credentials and account access settings</li>
                        <li>Saved items, wishlists, and shopping cart data</li>
                        <li>User preferences and personalized recommendations</li>
                        <li>Non-essential metadata associated with your account</li>
                    </ul>
                </section>

                <section>
                    <h2 className='font-[600] text-[20px] mb-2 text-gray-800'>What data is retained?</h2>
                    <p className='text-gray-600 mb-2'>For legal, tax, and regulatory compliance, we are required to retain certain information even after your account is deleted:</p>
                    <ul className='list-disc ml-6 text-gray-600 flex flex-col gap-1'>
                        <li>Transaction records and payment history</li>
                        <li>Order history and fulfillment details</li>
                        <li>Invoices and receipts for tax reporting purposes</li>
                        <li>Dispute resolution records and major communication logs related to orders</li>
                    </ul>
                </section>

                <section>
                    <h2 className='font-[600] text-[20px] mb-2 text-gray-800'>Retention Period</h2>
                    <p className='text-gray-600'>
                        Retained data (such as transaction records) will be kept for a period of <span className='font-semibold'>7 years</span> in accordance with Nigerian financial and tax regulations. After this period, the data will be either permanently purged from our storage or completely anonymized for statistical analysis.
                    </p>
                </section>
            </div>
        </div>
    </div>
  )
}

export default AccountDeletion
