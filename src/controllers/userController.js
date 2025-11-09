const me = (req, res) => {
  const { sub, role } = req.user;
  res.json({ email: sub, role });
};

module.exports = { me };
