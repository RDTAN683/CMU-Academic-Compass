export const scale=[1,1.25,1.5,1.75,2,2.25,2.5,2.75,3,4,5]
export const equivalents=['94–100','88–93','82–87','76–81','70–75','64–69','58–63','52–57','50–51','30–49','0–29']
export const grades=[...scale.map(n=>n.toFixed(2)),'INC','D','W','Pending']
export const kinds=['Academic','NSTP / CWTS','Non-academic','Excluded']
export const honors=[['Summa Cum Laude',1,1.2],['Magna Cum Laude',1.201,1.45],['Cum Laude',1.451,1.75]]
export const awards=[['University Honor Scholarship',1,1.45],['College Honor Scholarship',1.46,1.75],['Grant-in-Aid',1.76,2]]
export const minimum=18
export const manual=[
['At least 80% completed at CMU','§X.2a • Compare CMU units or hours with the prescribed curriculum. Transfer validation alone does not establish residency.'],
['Finished within prescribed years','§X.2b • Confirm actual completion against your approved program duration. Ask about approved extensions.'],
['Course credits verified','§X.2c • Include CMU academic work and validated external courses. Check repeats and transfers with your college.'],
['No other failures on record','§X.2d,g • Include prior institutions. Transferees with failures should verify a records waiver and first-year restart with CMU.'],
['NSTP passed','§X.2e • Passing is required despite exclusion from the honors average. Confirm any exemption.'],
['Conduct requirement met','§X.2f • A finding of guilt under the Code of Conduct affects eligibility.'],
['Special case resolved','§X.3 • Refer exceptions to the Scholarships and Awards Committee for University Academic Council approval. Select Not Applicable if none.']]
export const sources='<a href="https://www.scribd.com/document/1051151625/The-Student-Handbook-2017">2017 Student Handbook • third-party copy</a> · <a href="https://www.cmu.edu.ph/wp-content/uploads/2016/09/AR-2015-WEBSITE-ilovepdf-compressed.pdf#page=8">CMU 2015 Annual Report • PDF p. 8</a> · <a href="https://www.cmu.edu.ph/announcement-deadline-completion-of-inc-grades-1st-sem-ay-25-26/">CMU INC notice • first term 2025–26</a>'
export const caveat='Historical estimates only. Current CMU rules remain unverified. Only the Office of the University Registrar can confirm your record.'
