"""Optional: regenerate the independent numerical fixture with SciPy 1.17.0."""
import json
from pathlib import Path
import numpy as np
from scipy.stats import ttest_rel, ttest_ind
a=[2,3,7,9,10,12,16,19]
b=[3,2,9,8,13,11,15,20]
d=np.array(b)-np.array(a)
p=ttest_rel(b,a).confidence_interval(.95)
u=ttest_ind(b,a,equal_var=True).confidence_interval(.95)
case=dict(a=a,b=b,delta=float(d.mean()),correlation=float(np.corrcoef(a,b)[0,1]),paired=[float(p.low),float(p.high)],unpaired=[float(u.low),float(u.high)])
Path(__file__).with_name("reference-case.json").write_text(json.dumps(case,indent=2)+"\n")
