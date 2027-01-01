"""Extract the XDE assembly tree, including non-solid sensor shells, in mm."""
from pathlib import Path
import argparse
import json
import numpy as np
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TDocStd import TDocStd_Document
from OCP.TCollection import TCollection_ExtendedString
from OCP.XCAFDoc import XCAFDoc_DocumentTool
from OCP.TDF import TDF_LabelSequence, TDF_Label
from OCP.TDataStd import TDataStd_Name
from OCP.TopLoc import TopLoc_Location
from OCP.BRep import BRep_Tool
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.TopExp import TopExp_Explorer
from OCP.TopAbs import TopAbs_SOLID, TopAbs_FACE, TopAbs_REVERSED
from OCP.TopoDS import TopoDS
from OCP.IFSelect import IFSelect_RetDone

def mesh(shape, precision):
    BRepMesh_IncrementalMesh(shape, precision, False, 0.21, True)
    points, triangles, face_ids = [], [], []
    ex = TopExp_Explorer(shape, TopAbs_FACE)
    face_no = 0
    while ex.More():
        face = TopoDS.Face_s(ex.Current())
        loc = TopLoc_Location()
        tri = BRep_Tool.Triangulation_s(face, loc)
        if tri:
            origin = len(points) - 1
            tf = loc.Transformation()
            for i in range(1, tri.NbNodes() + 1):
                points.append(tri.Node(i).Transformed(tf).Coord())
            reverse = face.Orientation() == TopAbs_REVERSED
            for i in range(1, tri.NbTriangles() + 1):
                a, b, c = tri.Triangle(i).Get()
                if reverse:
                    b, c = c, b
                triangles.append((origin + a, origin + b, origin + c))
                face_ids.append(face_no)
        face_no += 1
        ex.Next()
    return np.array(points), np.array(triangles), np.array(face_ids)

def extract(path, out):
    doc = TDocStd_Document(TCollection_ExtendedString('XmlXCAF'))
    reader = STEPCAFControl_Reader()
    if reader.ReadFile(str(path)) != IFSelect_RetDone or not reader.Transfer(doc):
        raise ValueError(f"Cannot read {path}")
    tool = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
    roots = TDF_LabelSequence()
    tool.GetFreeShapes(roots)
    items, shells = [], []

    def visit(label, tr=TopLoc_Location(), parents=()):
        ref = TDF_Label()
        if tool.IsReference_s(label):
            tr = tr.Multiplied(tool.GetLocation_s(label))
            tool.GetReferredShape_s(label, ref)
            label = ref
        attr = TDataStd_Name()
        label_name = attr.Get().ToExtString() if label.FindAttribute(TDataStd_Name.GetID_s(), attr) else '?'
        branch = (*parents, label_name)
        children = TDF_LabelSequence()
        if tool.GetComponents_s(label, children):
            for i in range(1, children.Length() + 1):
                visit(children.Value(i), tr, branch)
            return
        shape = tool.GetShape_s(label).Moved(tr)
        exp = TopExp_Explorer(shape, TopAbs_SOLID)
        if not exp.More():
            shells.append((branch, shape))
        while exp.More():
            items.append((branch, exp.Current()))
            exp.Next()
    for i in range(1, roots.Length() + 1):
        visit(roots.Value(i))
    print(len(items), "solids and", len(shells), "surface groups")
    out.mkdir(exist_ok=True, parents=True)
    data = {}
    for i, (branch, shape) in enumerate(items + shells):
        verts, faces, ids = mesh(shape, 0.045)
        if not len(verts):
            print("No geometry", i, branch)
            continue
        print(i, branch[-1], len(faces), (verts.max(0)-verts.min(0)).round(3))
        data[f'v{i}'] = verts
        data[f'f{i}'] = faces
        data[f'i{i}'] = ids
        data[f'n{i}'] = '/'.join(branch)
    np.savez(out/'assembly.npz', **data)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('step', type=Path)
    args = parser.parse_args()
    extract(args.step, Path('.work'))
