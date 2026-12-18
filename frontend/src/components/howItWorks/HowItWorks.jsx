function HowItWorks() {
    const steps = [
        {
            number: "01",
            title: "Submit Missing-Child Report",
            description:
                "Parents register securely and submit child information, last-seen location, date, and a clear photograph.",
        },
        {
            number: "02",
            title: "Police Verification",
            description:
                "Authorized police personnel receive an immediate alert, review the submission, and verify the report.",
        },
        {
            number: "03",
            title: "Coordinate Sightings",
            description:
                "New sighting leads are attached to the case and evaluated by officers with full review notes.",
        },
        {
            number: "04",
            title: "Track Through Resolution",
            description:
                "Status changes are logged in the case timeline and delivered to the parent in real time.",
        },
    ];

    return (
        <section
            id="how-it-works"
            className="scroll-mt-20 border-y border-slate-200 bg-slate-50 px-4 py-16 sm:px-6 lg:px-8"
        >
            <div className="mx-auto max-w-7xl">
                <div className="max-w-2xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                        How It Works
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                        From Report to Resolution
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                        A clear four-step coordination pipeline connecting families with
                        authorized responders.
                    </p>
                </div>

                <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                    {steps.map((step) => (
                        <div
                            key={step.number}
                            className="rounded-xl border border-slate-200 bg-white p-6"
                        >
                            <span className="inline-flex rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800">
                                Step {step.number}
                            </span>
                            <h3 className="mt-4 text-base font-semibold text-slate-900">
                                {step.title}
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default HowItWorks;